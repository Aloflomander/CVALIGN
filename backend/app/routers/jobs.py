"""
Job description CRUD router.
Hiring managers and admins can create/update, all authenticated users can view.
"""

import json
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, func as sa_func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.job import JobDescription
from app.models.candidate import Candidate, EvaluationResult
from app.models.user import User
from app.schemas.job import (
    JobCreateRequest,
    JobUpdateRequest,
    JobResponse,
    JobListResponse,
    JobStatsResponse,
)
from app.core.security import get_current_user, RoleChecker

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def _job_to_response(job: JobDescription, candidate_count: int = 0, evaluated_count: int = 0) -> JobResponse:
    """Convert a JobDescription ORM object to a response schema."""
    return JobResponse(
        id=job.id,
        title=job.title,
        department=job.department,
        description=job.description,
        mandatory_skills=json.loads(job.mandatory_skills) if job.mandatory_skills else [],
        preferred_skills=json.loads(job.preferred_skills) if job.preferred_skills else [],
        min_experience_years=job.min_experience_years,
        behavioral_traits=json.loads(job.behavioral_traits) if job.behavioral_traits else [],
        weightage_config=json.loads(job.weightage_config) if job.weightage_config else {},
        status=job.status,
        created_by=job.created_by,
        created_at=job.created_at,
        updated_at=job.updated_at,
        candidate_count=candidate_count,
        evaluated_count=evaluated_count,
    )


@router.post(
    "",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_job(
    request: JobCreateRequest,
    user: User = Depends(RoleChecker(["admin", "hiring_manager"])),
    db: AsyncSession = Depends(get_db),
):
    """Create a new job description."""
    # Validate weightage sums to 100
    w = request.weightage_config
    if sum(w.values()) != 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Weightage values must sum to 100",
        )

    job = JobDescription(
        title=request.title,
        department=request.department,
        description=request.description,
        mandatory_skills=json.dumps(request.mandatory_skills),
        preferred_skills=json.dumps(request.preferred_skills),
        min_experience_years=request.min_experience_years,
        behavioral_traits=json.dumps(request.behavioral_traits),
        weightage_config=json.dumps(request.weightage_config),
        status=request.status,
        created_by=user.id,
    )
    db.add(job)
    await db.flush()
    await db.refresh(job)

    return _job_to_response(job)


@router.post(
    "/create",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_job_alias(
    request: JobCreateRequest,
    user: User = Depends(RoleChecker(["admin", "hiring_manager"])),
    db: AsyncSession = Depends(get_db),
):
    """Create a new job description (alias)."""
    return await create_job(request, user, db)


@router.get("", response_model=JobListResponse)
async def list_jobs(
    status_filter: str = Query(None, alias="status"),
    search: str = Query(None),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all job descriptions with candidate counts."""
    query = select(JobDescription)

    if status_filter:
        query = query.where(JobDescription.status == status_filter)
    if search:
        query = query.where(JobDescription.title.ilike(f"%{search}%"))

    query = query.order_by(JobDescription.created_at.desc())
    result = await db.execute(query)
    jobs = result.scalars().all()

    # Get candidate counts for each job
    job_responses = []
    for job in jobs:
        count_result = await db.execute(
            select(sa_func.count(Candidate.id)).where(Candidate.job_id == job.id)
        )
        candidate_count = count_result.scalar() or 0

        eval_result = await db.execute(
            select(sa_func.count(EvaluationResult.id)).where(EvaluationResult.job_id == job.id)
        )
        evaluated_count = eval_result.scalar() or 0

        job_responses.append(_job_to_response(job, candidate_count, evaluated_count))

    return JobListResponse(jobs=job_responses, total=len(job_responses))


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific job description."""
    result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    count_result = await db.execute(
        select(sa_func.count(Candidate.id)).where(Candidate.job_id == job.id)
    )
    candidate_count = count_result.scalar() or 0

    eval_result = await db.execute(
        select(sa_func.count(EvaluationResult.id)).where(EvaluationResult.job_id == job.id)
    )
    evaluated_count = eval_result.scalar() or 0

    return _job_to_response(job, candidate_count, evaluated_count)


@router.put("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: int,
    request: JobUpdateRequest,
    user: User = Depends(RoleChecker(["admin", "hiring_manager"])),
    db: AsyncSession = Depends(get_db),
):
    """Update a job description."""
    result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    update_data = request.model_dump(exclude_unset=True)

    # JSON-encode list/dict fields
    json_fields = ["mandatory_skills", "preferred_skills", "behavioral_traits", "weightage_config"]
    for field in json_fields:
        if field in update_data and update_data[field] is not None:
            if field == "weightage_config":
                if sum(update_data[field].values()) != 100:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Weightage values must sum to 100",
                    )
            update_data[field] = json.dumps(update_data[field])

    for key, value in update_data.items():
        setattr(job, key, value)

    await db.flush()
    await db.refresh(job)

    return _job_to_response(job)


@router.delete("/{job_id}", response_model=dict)
async def delete_job(
    job_id: int,
    user: User = Depends(RoleChecker(["admin"])),
    db: AsyncSession = Depends(get_db),
):
    """Delete a job description and all associated candidates/evaluations."""
    result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    await db.delete(job)
    await db.flush()

    return {"message": f"Job '{job.title}' and all associated data deleted"}


@router.get("/{job_id}/stats", response_model=JobStatsResponse)
async def get_job_stats(
    job_id: int,
    user: User = Depends(RoleChecker(["admin", "hiring_manager"])),
    db: AsyncSession = Depends(get_db),
):
    """Get aggregated evaluation statistics for a job."""
    # Verify job exists
    result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Total candidates
    count_result = await db.execute(
        select(sa_func.count(Candidate.id)).where(Candidate.job_id == job_id)
    )
    total_candidates = count_result.scalar() or 0

    # Evaluated candidates
    eval_count_result = await db.execute(
        select(sa_func.count(EvaluationResult.id)).where(EvaluationResult.job_id == job_id)
    )
    evaluated_candidates = eval_count_result.scalar() or 0

    # Average score
    avg_result = await db.execute(
        select(sa_func.avg(EvaluationResult.overall_score)).where(EvaluationResult.job_id == job_id)
    )
    average_score = avg_result.scalar()

    # Score distribution
    evals_result = await db.execute(
        select(EvaluationResult.overall_score).where(EvaluationResult.job_id == job_id)
    )
    scores = [row[0] for row in evals_result.all()]

    distribution = {"0-20": 0, "21-40": 0, "41-60": 0, "61-80": 0, "81-100": 0}
    for score in scores:
        if score <= 20:
            distribution["0-20"] += 1
        elif score <= 40:
            distribution["21-40"] += 1
        elif score <= 60:
            distribution["41-60"] += 1
        elif score <= 80:
            distribution["61-80"] += 1
        else:
            distribution["81-100"] += 1

    # Top 5 candidates
    top_result = await db.execute(
        select(EvaluationResult, Candidate)
        .join(Candidate, EvaluationResult.candidate_id == Candidate.id)
        .where(EvaluationResult.job_id == job_id)
        .order_by(EvaluationResult.overall_score.desc())
        .limit(5)
    )
    top_candidates = [
        {
            "name": candidate.name,
            "overall_score": evaluation.overall_score,
            "candidate_id": candidate.id,
        }
        for evaluation, candidate in top_result.all()
    ]

    return JobStatsResponse(
        total_candidates=total_candidates,
        evaluated_candidates=evaluated_candidates,
        average_score=round(average_score, 1) if average_score else None,
        score_distribution=distribution,
        top_candidates=top_candidates,
    )
