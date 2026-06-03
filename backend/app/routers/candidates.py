"""
Candidates router: Upload CVs, list candidates, trigger evaluations, export results.
"""

import os
import json
import csv
import io
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import select, func as sa_func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.job import JobDescription
from app.models.candidate import Candidate, EvaluationResult
from app.schemas.candidate import (
    CandidateResponse,
    CandidateDetailResponse,
    EvaluationResponse,
    CandidateListResponse,
    RecruiterNotesRequest,
    UploadResponse,
    EvaluateResponse,
)
from app.core.security import get_current_user, RoleChecker
from app.services.file_service import extract_text, extract_candidate_name

router = APIRouter(prefix="/jobs/{job_id}/candidates", tags=["Candidates"])


def _candidate_to_response(candidate: Candidate) -> CandidateResponse:
    """Convert a Candidate ORM object to a response schema with evaluation scores."""
    eval_result = candidate.evaluation
    return CandidateResponse(
        id=candidate.id,
        job_id=candidate.job_id,
        name=candidate.name,
        email=candidate.email,
        file_name=candidate.file_name,
        uploaded_by=candidate.uploaded_by,
        uploaded_at=candidate.uploaded_at,
        overall_score=eval_result.overall_score if eval_result else None,
        skills_score=eval_result.skills_score if eval_result else None,
        experience_score=eval_result.experience_score if eval_result else None,
        traits_score=eval_result.traits_score if eval_result else None,
        is_evaluated=eval_result is not None,
    )


async def _get_job_or_404(job_id: int, db: AsyncSession) -> JobDescription:
    """Fetch a job or raise 404."""
    result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_candidates(
    job_id: int,
    files: list[UploadFile] = File(...),
    user: User = Depends(RoleChecker(["admin", "recruiter"])),
    db: AsyncSession = Depends(get_db),
):
    """Upload batch CV files (PDF/DOCX) for a job."""
    job = await _get_job_or_404(job_id, db)

    if len(files) > settings.MAX_BATCH_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Maximum {settings.MAX_BATCH_SIZE} files per batch",
        )

    # Ensure upload directory exists
    upload_dir = settings.upload_path / str(job_id)
    upload_dir.mkdir(parents=True, exist_ok=True)

    uploaded_candidates = []
    errors = []

    for file in files:
        # Validate file type
        ext = Path(file.filename).suffix.lower()
        if ext not in (".pdf", ".docx"):
            errors.append(f"{file.filename}: unsupported format (only .pdf and .docx)")
            continue

        # Validate file size
        content = await file.read()
        if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
            errors.append(f"{file.filename}: exceeds {settings.MAX_FILE_SIZE_MB}MB limit")
            continue

        # Save file
        safe_filename = f"{len(uploaded_candidates)}_{file.filename}"
        file_path = upload_dir / safe_filename

        with open(file_path, "wb") as f:
            f.write(content)

        # Extract text
        try:
            raw_text = extract_text(str(file_path))
        except Exception as e:
            errors.append(f"{file.filename}: text extraction failed ({str(e)})")
            os.remove(file_path)
            continue

        # Extract candidate name
        name = extract_candidate_name(raw_text, file.filename)

        # Create candidate record
        candidate = Candidate(
            job_id=job_id,
            name=name,
            file_path=str(file_path),
            file_name=file.filename,
            raw_text=raw_text,
            uploaded_by=user.id,
        )
        db.add(candidate)
        await db.flush()
        await db.refresh(candidate)

        uploaded_candidates.append(candidate)

    # Index candidates in vector store (non-blocking for now)
    try:
        from app.services.vector_service import vector_service
        for candidate in uploaded_candidates:
            if candidate.raw_text:
                vector_service.index_candidate(job_id, candidate.id, candidate.raw_text)
    except Exception as e:
        # Vector indexing failure shouldn't block upload
        print(f"Warning: Vector indexing failed: {e}")

    message = f"Successfully uploaded {len(uploaded_candidates)} file(s)"
    if errors:
        message += f". Errors: {'; '.join(errors)}"

    return UploadResponse(
        message=message,
        uploaded_count=len(uploaded_candidates),
        candidates=[_candidate_to_response(c) for c in uploaded_candidates],
    )


@router.get("", response_model=CandidateListResponse)
async def list_candidates(
    job_id: int,
    search: str = Query(None),
    min_score: float = Query(None, ge=0, le=100),
    max_score: float = Query(None, ge=0, le=100),
    sort_by: str = Query("uploaded_at", regex="^(name|overall_score|skills_score|experience_score|traits_score|uploaded_at)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List candidates for a job with search, filtering, sorting, and pagination."""
    await _get_job_or_404(job_id, db)

    # Build query with eager loading of evaluation
    query = (
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.job_id == job_id)
    )

    if search:
        query = query.where(Candidate.name.ilike(f"%{search}%"))

    # Sorting
    if sort_by == "uploaded_at":
        order_col = Candidate.uploaded_at
    elif sort_by == "name":
        order_col = Candidate.name
    else:
        # For score-based sorting, we need to join with evaluation
        query = query.outerjoin(EvaluationResult, Candidate.id == EvaluationResult.candidate_id)
        score_map = {
            "overall_score": EvaluationResult.overall_score,
            "skills_score": EvaluationResult.skills_score,
            "experience_score": EvaluationResult.experience_score,
            "traits_score": EvaluationResult.traits_score,
        }
        order_col = score_map.get(sort_by, EvaluationResult.overall_score)

    if sort_order == "desc":
        query = query.order_by(order_col.desc())
    else:
        query = query.order_by(order_col.asc())

    # Execute
    result = await db.execute(query)
    all_candidates = result.scalars().unique().all()

    # Post-query filtering by score (since we need the evaluation relationship)
    if min_score is not None or max_score is not None:
        filtered = []
        for c in all_candidates:
            if c.evaluation:
                score = c.evaluation.overall_score
                if min_score is not None and score < min_score:
                    continue
                if max_score is not None and score > max_score:
                    continue
            elif min_score is not None:
                continue  # Unevaluated candidates excluded when min_score is set
            filtered.append(c)
        all_candidates = filtered

    total = len(all_candidates)

    # Pagination
    start = (page - 1) * page_size
    end = start + page_size
    paged = all_candidates[start:end]

    return CandidateListResponse(
        candidates=[_candidate_to_response(c) for c in paged],
        total=total,
    )


@router.get("/{candidate_id}", response_model=CandidateDetailResponse)
async def get_candidate(
    job_id: int,
    candidate_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed candidate info including evaluation results."""
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.id == candidate_id, Candidate.job_id == job_id)
    )
    candidate = result.scalars().first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    eval_data = None
    if candidate.evaluation:
        ev = candidate.evaluation
        eval_data = EvaluationResponse(
            id=ev.id,
            candidate_id=ev.candidate_id,
            job_id=ev.job_id,
            overall_score=ev.overall_score,
            skills_score=ev.skills_score,
            experience_score=ev.experience_score,
            traits_score=ev.traits_score,
            strengths=json.loads(ev.strengths) if isinstance(ev.strengths, str) else ev.strengths,
            weaknesses=json.loads(ev.weaknesses) if isinstance(ev.weaknesses, str) else ev.weaknesses,
            detailed_feedback=ev.detailed_feedback,
            role_fit_summary=ev.role_fit_summary,
            evaluated_at=ev.evaluated_at,
            recruiter_notes=ev.recruiter_notes,
        )

    return CandidateDetailResponse(
        id=candidate.id,
        job_id=candidate.job_id,
        name=candidate.name,
        email=candidate.email,
        file_name=candidate.file_name,
        raw_text=candidate.raw_text,
        uploaded_by=candidate.uploaded_by,
        uploaded_at=candidate.uploaded_at,
        evaluation=eval_data,
    )


@router.post("/{candidate_id}/evaluate", response_model=CandidateResponse)
async def evaluate_single_candidate(
    job_id: int,
    candidate_id: int,
    user: User = Depends(RoleChecker(["admin", "recruiter"])),
    db: AsyncSession = Depends(get_db),
):
    """Evaluate a single candidate using the RAG pipeline."""
    from app.services.rag_service import rag_service
    from app.services.vector_service import vector_service

    # Get job and candidate
    job = await _get_job_or_404(job_id, db)

    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.id == candidate_id, Candidate.job_id == job_id)
    )
    candidate = result.scalars().first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # Build job description dict
    jd = {
        "title": job.title,
        "department": job.department,
        "description": job.description,
        "mandatory_skills": json.loads(job.mandatory_skills),
        "preferred_skills": json.loads(job.preferred_skills),
        "min_experience_years": job.min_experience_years,
        "behavioral_traits": json.loads(job.behavioral_traits),
        "weightage_config": json.loads(job.weightage_config),
    }

    # Get relevant chunks from vector store
    query_text = f"{job.title} {job.description} {job.mandatory_skills}"
    relevant_chunks = vector_service.get_candidate_chunks(
        job_id, candidate.id, query_text, k=5
    )

    # Run evaluation
    eval_result = await rag_service.evaluate_candidate(
        candidate_text=candidate.raw_text,
        job_description=jd,
        relevant_chunks=relevant_chunks,
    )

    # Save or update evaluation result
    if candidate.evaluation:
        ev = candidate.evaluation
        ev.overall_score = eval_result["overall_score"]
        ev.skills_score = eval_result["skills_score"]
        ev.experience_score = eval_result["experience_score"]
        ev.traits_score = eval_result["traits_score"]
        ev.strengths = json.dumps(eval_result["strengths"])
        ev.weaknesses = json.dumps(eval_result["weaknesses"])
        ev.detailed_feedback = eval_result["detailed_feedback"]
        ev.role_fit_summary = eval_result["role_fit_summary"]
        ev.raw_llm_response = json.dumps(eval_result)
    else:
        ev = EvaluationResult(
            candidate_id=candidate.id,
            job_id=job_id,
            overall_score=eval_result["overall_score"],
            skills_score=eval_result["skills_score"],
            experience_score=eval_result["experience_score"],
            traits_score=eval_result["traits_score"],
            strengths=json.dumps(eval_result["strengths"]),
            weaknesses=json.dumps(eval_result["weaknesses"]),
            detailed_feedback=eval_result["detailed_feedback"],
            role_fit_summary=eval_result["role_fit_summary"],
            raw_llm_response=json.dumps(eval_result),
        )
        db.add(ev)

    await db.flush()
    await db.refresh(candidate)

    # Reload with evaluation
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.id == candidate_id)
    )
    candidate = result.scalars().first()

    return _candidate_to_response(candidate)


@router.post("/evaluate-all", response_model=EvaluateResponse)
async def evaluate_all_candidates(
    job_id: int,
    user: User = Depends(RoleChecker(["admin", "recruiter"])),
    db: AsyncSession = Depends(get_db),
):
    """Evaluate all unevaluated candidates for a job."""
    from app.services.rag_service import rag_service
    from app.services.vector_service import vector_service

    job = await _get_job_or_404(job_id, db)

    # Get unevaluated candidates
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.job_id == job_id)
    )
    candidates = result.scalars().unique().all()
    unevaluated = [c for c in candidates if c.evaluation is None]

    if not unevaluated:
        return EvaluateResponse(
            message="All candidates have already been evaluated",
            evaluated_count=0,
            results=[],
        )

    # Build job description dict
    jd = {
        "title": job.title,
        "department": job.department,
        "description": job.description,
        "mandatory_skills": json.loads(job.mandatory_skills),
        "preferred_skills": json.loads(job.preferred_skills),
        "min_experience_years": job.min_experience_years,
        "behavioral_traits": json.loads(job.behavioral_traits),
        "weightage_config": json.loads(job.weightage_config),
    }

    query_text = f"{job.title} {job.description} {job.mandatory_skills}"
    evaluated = []

    for candidate in unevaluated:
        relevant_chunks = vector_service.get_candidate_chunks(
            job_id, candidate.id, query_text, k=5
        )

        eval_result = await rag_service.evaluate_candidate(
            candidate_text=candidate.raw_text,
            job_description=jd,
            relevant_chunks=relevant_chunks,
        )

        ev = EvaluationResult(
            candidate_id=candidate.id,
            job_id=job_id,
            overall_score=eval_result["overall_score"],
            skills_score=eval_result["skills_score"],
            experience_score=eval_result["experience_score"],
            traits_score=eval_result["traits_score"],
            strengths=json.dumps(eval_result["strengths"]),
            weaknesses=json.dumps(eval_result["weaknesses"]),
            detailed_feedback=eval_result["detailed_feedback"],
            role_fit_summary=eval_result["role_fit_summary"],
            raw_llm_response=json.dumps(eval_result),
        )
        db.add(ev)
        await db.flush()
        evaluated.append(candidate)

    # Reload all with evaluations
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.job_id == job_id, Candidate.id.in_([c.id for c in evaluated]))
    )
    reloaded = result.scalars().unique().all()

    return EvaluateResponse(
        message=f"Successfully evaluated {len(evaluated)} candidate(s)",
        evaluated_count=len(evaluated),
        results=[_candidate_to_response(c) for c in reloaded],
    )


@router.patch("/{candidate_id}/notes", response_model=CandidateDetailResponse)
async def update_recruiter_notes(
    job_id: int,
    candidate_id: int,
    request: RecruiterNotesRequest,
    user: User = Depends(RoleChecker(["admin", "recruiter"])),
    db: AsyncSession = Depends(get_db),
):
    """Update recruiter notes for a candidate's evaluation."""
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.id == candidate_id, Candidate.job_id == job_id)
    )
    candidate = result.scalars().first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    if not candidate.evaluation:
        raise HTTPException(status_code=400, detail="Candidate has not been evaluated yet")

    candidate.evaluation.recruiter_notes = request.notes
    await db.flush()
    await db.refresh(candidate)

    # Re-fetch for full detail response
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.id == candidate_id)
    )
    candidate = result.scalars().first()

    ev = candidate.evaluation
    eval_data = EvaluationResponse(
        id=ev.id,
        candidate_id=ev.candidate_id,
        job_id=ev.job_id,
        overall_score=ev.overall_score,
        skills_score=ev.skills_score,
        experience_score=ev.experience_score,
        traits_score=ev.traits_score,
        strengths=json.loads(ev.strengths) if isinstance(ev.strengths, str) else ev.strengths,
        weaknesses=json.loads(ev.weaknesses) if isinstance(ev.weaknesses, str) else ev.weaknesses,
        detailed_feedback=ev.detailed_feedback,
        role_fit_summary=ev.role_fit_summary,
        evaluated_at=ev.evaluated_at,
        recruiter_notes=ev.recruiter_notes,
    )

    return CandidateDetailResponse(
        id=candidate.id,
        job_id=candidate.job_id,
        name=candidate.name,
        email=candidate.email,
        file_name=candidate.file_name,
        raw_text=candidate.raw_text,
        uploaded_by=candidate.uploaded_by,
        uploaded_at=candidate.uploaded_at,
        evaluation=eval_data,
    )


# ─── Export endpoint (at job level, not nested under candidates) ─────────────
# This is registered separately in main.py

export_router = APIRouter(prefix="/jobs/{job_id}", tags=["Export"])


@export_router.get("/export")
async def export_candidates_csv(
    job_id: int,
    user: User = Depends(RoleChecker(["admin", "hiring_manager"])),
    db: AsyncSession = Depends(get_db),
):
    """Export candidate evaluation results as CSV."""
    result = await db.execute(
        select(Candidate)
        .options(selectinload(Candidate.evaluation))
        .where(Candidate.job_id == job_id)
        .order_by(Candidate.name)
    )
    candidates = result.scalars().unique().all()

    # Build CSV
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Name", "Email", "File", "Overall Score", "Skills Score",
        "Experience Score", "Traits Score", "Strengths", "Weaknesses",
        "Role Fit Summary", "Recruiter Notes",
    ])

    for c in candidates:
        ev = c.evaluation
        writer.writerow([
            c.name,
            c.email or "",
            c.file_name,
            ev.overall_score if ev else "",
            ev.skills_score if ev else "",
            ev.experience_score if ev else "",
            ev.traits_score if ev else "",
            "; ".join(json.loads(ev.strengths)) if ev else "",
            "; ".join(json.loads(ev.weaknesses)) if ev else "",
            ev.role_fit_summary if ev else "",
            ev.recruiter_notes or "" if ev else "",
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=job_{job_id}_candidates.csv"},
    )
