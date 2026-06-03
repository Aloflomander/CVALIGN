"""
Pydantic schemas for job description endpoints.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class JobCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    department: Optional[str] = Field(None, max_length=255)
    description: str = Field(..., min_length=10)
    mandatory_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    min_experience_years: int = Field(default=0, ge=0)
    behavioral_traits: list[str] = Field(default_factory=list)
    weightage_config: dict = Field(
        default={"skills": 40, "experience": 30, "traits": 30},
        description="Must have keys: skills, experience, traits summing to 100"
    )
    status: str = Field(
        default="draft",
        pattern="^(draft|active|archived)$"
    )


class JobUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=255)
    department: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = Field(None, min_length=10)
    mandatory_skills: Optional[list[str]] = None
    preferred_skills: Optional[list[str]] = None
    min_experience_years: Optional[int] = Field(None, ge=0)
    behavioral_traits: Optional[list[str]] = None
    weightage_config: Optional[dict] = None
    status: Optional[str] = Field(None, pattern="^(draft|active|archived)$")


class JobResponse(BaseModel):
    id: int
    title: str
    department: Optional[str]
    description: str
    mandatory_skills: list[str]
    preferred_skills: list[str]
    min_experience_years: int
    behavioral_traits: list[str]
    weightage_config: dict
    status: str
    created_by: int
    created_at: datetime
    updated_at: datetime
    candidate_count: int = 0
    evaluated_count: int = 0

    model_config = {"from_attributes": True}


class JobListResponse(BaseModel):
    jobs: list[JobResponse]
    total: int


class JobStatsResponse(BaseModel):
    total_candidates: int
    evaluated_candidates: int
    average_score: Optional[float]
    score_distribution: dict  # {"0-20": 2, "21-40": 5, ...}
    top_candidates: list[dict]
