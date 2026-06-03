"""
RAG Evaluation Service: LangGraph-based CV evaluation pipeline.
Uses Gemini LLM with structured output for objective scoring.
"""

import json
from typing import TypedDict, Optional

from pydantic import BaseModel, Field

from app.config import settings


# ─── Structured Output Schema ────────────────────────────────────────────────

class EvaluationOutput(BaseModel):
    """Schema for the structured LLM evaluation output."""
    overall_score: float = Field(
        description="Composite alignment score from 0-100"
    )
    skills_score: float = Field(
        description="Score for technical/functional skills match (0-100)"
    )
    experience_score: float = Field(
        description="Score for experience level and relevance (0-100)"
    )
    traits_score: float = Field(
        description="Score for behavioral traits and soft skills (0-100)"
    )
    strengths: list[str] = Field(
        description="3-5 specific strengths of this candidate for the role"
    )
    weaknesses: list[str] = Field(
        description="3-5 specific weaknesses or gaps for the role"
    )
    detailed_feedback: str = Field(
        description="2-3 paragraph detailed analysis of the candidate's fit"
    )
    role_fit_summary: str = Field(
        description="One-line recommendation (e.g., 'Strong fit for senior backend roles')"
    )


# ─── LangGraph State ─────────────────────────────────────────────────────────

class EvaluationState(TypedDict):
    candidate_text: str
    job_description: dict
    relevant_chunks: list[str]
    evaluation: Optional[dict]
    error: Optional[str]


# ─── System Prompt ────────────────────────────────────────────────────────────

EVALUATION_SYSTEM_PROMPT = """You are an expert HR evaluation AI for the CVALIGN system. Your job is to objectively evaluate a candidate's CV/resume against a specific job description.

## Your Evaluation Criteria

You will score the candidate across three dimensions:

1. **Skills Score (0-100):** How well do the candidate's technical and functional skills match the mandatory and preferred skills listed in the job description? Award higher scores for mandatory skill matches.

2. **Experience Score (0-100):** Does the candidate meet the minimum experience threshold? Is their work history relevant to the role? Consider depth, breadth, and recency of experience.

3. **Traits Score (0-100):** Based on the resume's content, communication style, and achievements, how well does the candidate demonstrate the desired behavioral traits?

## Scoring Rules
- Be objective and evidence-based. Only score based on what is explicitly stated or strongly implied in the resume.
- The overall_score MUST be calculated as a weighted average using the provided weights:
  overall_score = (skills_score * skills_weight + experience_score * experience_weight + traits_score * traits_weight) / 100
- Provide exactly 3-5 specific strengths and 3-5 specific weaknesses.
- The detailed_feedback should be 2-3 paragraphs explaining your reasoning.
- The role_fit_summary should be a single concise sentence.

## Important
- Do NOT hallucinate skills or experience not present in the resume.
- If the resume is sparse or unclear, note this as a weakness and score conservatively.
- Consider both mandatory and preferred skills, but weight mandatory skills more heavily.
"""


# ─── RAG Service Class ────────────────────────────────────────────────────────

class RAGService:
    """Orchestrates the CV evaluation pipeline using LangGraph."""

    def __init__(self):
        self._llm = None
        self._structured_llm = None

    @property
    def llm(self):
        """Lazy-load the Gemini LLM."""
        if self._llm is None:
            from langchain_google_genai import ChatGoogleGenerativeAI
            self._llm = ChatGoogleGenerativeAI(
                model=settings.LLM_MODEL,
                google_api_key=settings.GOOGLE_API_KEY,
                temperature=0.1,  # Low temperature for consistent scoring
            )
        return self._llm

    @property
    def structured_llm(self):
        """LLM bound to structured output schema."""
        if self._structured_llm is None:
            self._structured_llm = self.llm.with_structured_output(EvaluationOutput)
        return self._structured_llm

    def _build_evaluation_prompt(
        self,
        candidate_text: str,
        job_description: dict,
        relevant_chunks: list[str],
    ) -> str:
        """Build the evaluation prompt with job context and candidate data."""
        # Format job description
        jd_section = f"""## Job Description
**Title:** {job_description.get('title', 'N/A')}
**Department:** {job_description.get('department', 'N/A')}
**Description:** {job_description.get('description', 'N/A')}

**Mandatory Skills:** {', '.join(job_description.get('mandatory_skills', []))}
**Preferred Skills:** {', '.join(job_description.get('preferred_skills', []))}
**Minimum Experience:** {job_description.get('min_experience_years', 0)} years
**Behavioral Traits:** {', '.join(job_description.get('behavioral_traits', []))}

**Scoring Weights:**
- Skills: {job_description.get('weightage_config', {}).get('skills', 40)}%
- Experience: {job_description.get('weightage_config', {}).get('experience', 30)}%
- Traits: {job_description.get('weightage_config', {}).get('traits', 30)}%
"""

        # Format relevant chunks
        chunks_section = ""
        if relevant_chunks:
            chunks_text = "\n---\n".join(relevant_chunks)
            chunks_section = f"""## Most Relevant Resume Sections (Retrieved via Semantic Search)
{chunks_text}
"""

        # Full candidate text
        candidate_section = f"""## Full Resume Text
{candidate_text[:8000]}
"""

        return f"""{jd_section}

{chunks_section}

{candidate_section}

Please evaluate this candidate against the job description above. Use the scoring weights specified."""

    async def evaluate_candidate(
        self,
        candidate_text: str,
        job_description: dict,
        relevant_chunks: list[str],
    ) -> dict:
        """
        Run the full evaluation pipeline for a single candidate.
        Returns the evaluation result as a dictionary.
        """
        try:
            prompt = self._build_evaluation_prompt(
                candidate_text, job_description, relevant_chunks
            )

            from langchain_core.messages import SystemMessage, HumanMessage

            messages = [
                SystemMessage(content=EVALUATION_SYSTEM_PROMPT),
                HumanMessage(content=prompt),
            ]

            result = await self.structured_llm.ainvoke(messages)

            # Validate and recalculate overall score using weights
            weights = job_description.get("weightage_config", {
                "skills": 40, "experience": 30, "traits": 30
            })
            calculated_overall = (
                result.skills_score * weights.get("skills", 40) +
                result.experience_score * weights.get("experience", 30) +
                result.traits_score * weights.get("traits", 30)
            ) / 100

            result_dict = result.model_dump()
            result_dict["overall_score"] = round(calculated_overall, 1)

            return result_dict

        except Exception as e:
            # Return a fallback result on error
            return {
                "overall_score": 0.0,
                "skills_score": 0.0,
                "experience_score": 0.0,
                "traits_score": 0.0,
                "strengths": ["Unable to evaluate - see error details"],
                "weaknesses": [f"Evaluation error: {str(e)}"],
                "detailed_feedback": f"An error occurred during evaluation: {str(e)}. "
                                     "Please check your API key and try again.",
                "role_fit_summary": "Evaluation failed",
                "error": str(e),
            }


# Singleton instance
rag_service = RAGService()
