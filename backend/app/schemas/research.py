from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.schemas.disease import DiseaseListResponse
from app.schemas.topic import TopicListResponse


class ResearchPaperListResponse(BaseModel):
    """Summary schema for listing research papers."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    authors: Optional[str] = None
    journal: Optional[str] = None
    year: Optional[int] = None
    doi: Optional[str] = None
    source: Optional[str] = None
    url: Optional[str] = None
    evidence_grade: Optional[str] = None


class ResearchPaperDetailResponse(ResearchPaperListResponse):
    """Detailed research paper schema including abstract, full text URL, and links."""

    abstract: Optional[str] = None
    full_text_url: Optional[str] = None
    topics: list[TopicListResponse] = []
    diseases: list[DiseaseListResponse] = []
