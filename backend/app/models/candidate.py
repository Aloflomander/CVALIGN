"""
Candidate and EvaluationResult ORM Models
Stores uploaded CVs and their AI-generated evaluation results.
"""

from datetime import datetime
from sqlalchemy import String, Integer, Float, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Candidate(Base):
    __tablename__ = "candidates"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    job_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("job_descriptions.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    raw_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    uploaded_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=False
    )
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    job = relationship("JobDescription", back_populates="candidates")
    evaluation = relationship(
        "EvaluationResult",
        back_populates="candidate",
        uselist=False,
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Candidate(id={self.id}, name='{self.name}', job_id={self.job_id})>"


class EvaluationResult(Base):
    __tablename__ = "evaluation_results"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    candidate_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("candidates.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    job_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("job_descriptions.id", ondelete="CASCADE"),
        nullable=False,
    )
    overall_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    skills_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    experience_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    traits_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    strengths: Mapped[str] = mapped_column(
        Text, nullable=False, default="[]",
        doc="JSON list of strength bullet points"
    )
    weaknesses: Mapped[str] = mapped_column(
        Text, nullable=False, default="[]",
        doc="JSON list of weakness bullet points"
    )
    detailed_feedback: Mapped[str] = mapped_column(
        Text, nullable=False, default="",
        doc="Full LLM-generated multi-paragraph analysis"
    )
    role_fit_summary: Mapped[str] = mapped_column(
        String(500), nullable=False, default="",
        doc="One-line fit recommendation"
    )
    raw_llm_response: Mapped[str] = mapped_column(
        Text, nullable=False, default="{}",
        doc="Raw JSON from LLM for debugging"
    )
    evaluated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    recruiter_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    candidate = relationship("Candidate", back_populates="evaluation")

    def __repr__(self) -> str:
        return f"<EvaluationResult(id={self.id}, candidate_id={self.candidate_id}, score={self.overall_score})>"
