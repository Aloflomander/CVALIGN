"""
Pydantic schemas for candidate and evaluation endpoints.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class CandidateResponse(BaseModel):
    id: int
    job_id: int
    name: str
    email: Optional[str]
    file_name: str
    uploaded_by: int
    uploaded_at: datetime
    # Evaluation summary (flattened for table view)
    overall_score: Optional[float] = None
    skills_score: Optional[float] = None
    experience_score: Optional[float] = None
    traits_score: Optional[float] = None
    is_evaluated: bool = False

    model_config = {"from_attributes": True}


class CandidateDetailResponse(BaseModel):
    id: int
    job_id: int
    name: str
    email: Optional[str]
    file_name: str
    raw_text: str
    uploaded_by: int
    uploaded_at: datetime
    evaluation: Optional["EvaluationResponse"] = None

    model_config = {"from_attributes": True}


class EvaluationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    overall_score: float
    skills_score: float
    experience_score: float
    traits_score: float
    strengths: list[str]
    weaknesses: list[str]
    detailed_feedback: str
    role_fit_summary: str
    evaluated_at: datetime
    recruiter_notes: Optional[str] = None

    model_config = {"from_attributes": True}


class CandidateListResponse(BaseModel):
    candidates: list[CandidateResponse]
    total: int


class RecruiterNotesRequest(BaseModel):
    notes: str = Field(..., max_length=5000)


class UploadResponse(BaseModel):
    message: str
    uploaded_count: int
    candidates: list[CandidateResponse]


class EvaluateResponse(BaseModel):
    message: str
    evaluated_count: int
    results: list[CandidateResponse]
