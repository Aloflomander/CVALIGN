"""
JobDescription ORM Model
Stores job criteria including skills, experience, traits, and weightage config.
"""

from datetime import datetime
from sqlalchemy import String, Integer, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    department: Mapped[str | None] = mapped_column(String(255), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    mandatory_skills: Mapped[str] = mapped_column(
        Text, nullable=False, default="[]",
        doc="JSON-encoded list of mandatory skill strings"
    )
    preferred_skills: Mapped[str] = mapped_column(
        Text, nullable=False, default="[]",
        doc="JSON-encoded list of preferred skill strings"
    )
    min_experience_years: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    behavioral_traits: Mapped[str] = mapped_column(
        Text, nullable=False, default="[]",
        doc="JSON-encoded list of behavioral trait strings"
    )
    weightage_config: Mapped[str] = mapped_column(
        Text, nullable=False,
        default='{"skills": 40, "experience": 30, "traits": 30}',
        doc="JSON object with keys: skills, experience, traits (must sum to 100)"
    )
    status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="draft",
        doc="One of: draft, active, archived"
    )
    created_by: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relationships
    candidates = relationship("Candidate", back_populates="job", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<JobDescription(id={self.id}, title='{self.title}', status='{self.status}')>"
