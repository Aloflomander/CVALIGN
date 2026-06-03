"""
Top-level evaluation router for direct CV evaluation against specific or custom job requirements.
"""

import os
import json
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.job import JobDescription
from app.core.security import get_current_user
from app.services.file_service import extract_text
from app.services.vector_service import vector_service
from app.services.rag_service import rag_service

router = APIRouter(tags=["CV Evaluation"])


@router.post("/evaluate/cv")
async def evaluate_cv(
    file: UploadFile = File(...),
    job_id: Optional[int] = Form(None),
    job_title: Optional[str] = Form(None),
    job_description: Optional[str] = Form(None),
    mandatory_skills: Optional[str] = Form(None),
    preferred_skills: Optional[str] = Form(None),
    min_experience_years: Optional[int] = Form(0),
    behavioral_traits: Optional[str] = Form(None),
    weightage_config: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """
    Directly evaluate a CV file (PDF/DOCX) against a job.
    Matches either an existing job_id or a set of custom job parameters.
    Returns structured evaluation with alignment_score, strengths, weaknesses, and role_fit_explanation.
    """
    # 1. Validate file format
    ext = Path(file.filename).suffix.lower()
    if ext not in (".pdf", ".docx"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported format. Only .pdf and .docx are supported.",
        )

    # 2. Get/construct job description dictionary
    if job_id is not None:
        result = await db.execute(select(JobDescription).where(JobDescription.id == job_id))
        job = result.scalars().first()
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Job description with ID {job_id} not found",
            )
        jd = {
            "title": job.title,
            "department": job.department or "General",
            "description": job.description,
            "mandatory_skills": json.loads(job.mandatory_skills) if job.mandatory_skills else [],
            "preferred_skills": json.loads(job.preferred_skills) if job.preferred_skills else [],
            "min_experience_years": job.min_experience_years,
            "behavioral_traits": json.loads(job.behavioral_traits) if job.behavioral_traits else [],
            "weightage_config": json.loads(job.weightage_config) if job.weightage_config else {"skills": 40, "experience": 30, "traits": 30},
        }
        target_job_id = job_id
    else:
        if not job_title or not job_description:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either 'job_id' must be specified, or both 'job_title' and 'job_description' must be provided.",
            )

        def parse_list_str(val: Optional[str]) -> list[str]:
            if not val:
                return []
            try:
                parsed = json.loads(val)
                if isinstance(parsed, list):
                    return parsed
            except:
                pass
            return [item.strip() for item in val.split(",") if item.strip()]

        def parse_dict_str(val: Optional[str]) -> dict:
            if not val:
                return {"skills": 40, "experience": 30, "traits": 30}
            try:
                parsed = json.loads(val)
                if isinstance(parsed, dict):
                    return parsed
            except:
                pass
            return {"skills": 40, "experience": 30, "traits": 30}

        jd = {
            "title": job_title,
            "department": "Direct Evaluation",
            "description": job_description,
            "mandatory_skills": parse_list_str(mandatory_skills),
            "preferred_skills": parse_list_str(preferred_skills),
            "min_experience_years": min_experience_years,
            "behavioral_traits": parse_list_str(behavioral_traits),
            "weightage_config": parse_dict_str(weightage_config),
        }
        target_job_id = 0  # Dedicated ID for temporary/direct evaluations

    # 3. Read and save file temporarily
    temp_dir = settings.upload_path / "temp"
    temp_dir.mkdir(parents=True, exist_ok=True)
    temp_path = temp_dir / file.filename

    try:
        content = await file.read()
        with open(temp_path, "wb") as f:
            f.write(content)

        # 4. Extract text
        raw_text = extract_text(str(temp_path))
        if not raw_text.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Extracted text is empty. The PDF or Word file may be scanned or empty.",
            )

        # 5. Index text into FAISS for RAG retrieval
        vector_service.index_candidate(target_job_id, 0, raw_text)

        # 6. Retrieve relevant context chunks
        query_text = f"{jd['title']} {jd['description']} {', '.join(jd['mandatory_skills'])}"
        relevant_chunks = vector_service.get_candidate_chunks(
            target_job_id, 0, query_text, k=5
        )

        # 7. Execute evaluation using Gemini and LangGraph-backed service
        eval_result = await rag_service.evaluate_candidate(
            candidate_text=raw_text,
            job_description=jd,
            relevant_chunks=relevant_chunks,
        )

        # 8. Construct unified structured response matching exactly what was requested
        return {
            "alignment_score": eval_result.get("overall_score", 0.0),
            "strengths": eval_result.get("strengths", []),
            "weaknesses": eval_result.get("weaknesses", []),
            "role_fit_explanation": eval_result.get("detailed_feedback", ""),
            "skills_score": eval_result.get("skills_score", 0.0),
            "experience_score": eval_result.get("experience_score", 0.0),
            "traits_score": eval_result.get("traits_score", 0.0),
            "role_fit_summary": eval_result.get("role_fit_summary", ""),
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during direct evaluation: {str(e)}"
        )
    finally:
        if temp_path.exists():
            os.remove(temp_path)
