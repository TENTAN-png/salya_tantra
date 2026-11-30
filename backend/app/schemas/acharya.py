from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.schemas.timeline import TimelineEventResponse


class AcharyaListResponse(BaseModel):
    """Summary schema for listing historical Acharyas."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    devanagari: Optional[str] = None
    alternative_names: Optional[str] = None
    period: Optional[str] = None
    birthplace: Optional[str] = None
    region: Optional[str] = None
    image_url: Optional[str] = None


class AcharyaDetailResponse(AcharyaListResponse):
    """Detailed Acharya schema including lineage, contributions, and timeline events."""

    guru_lineage: Optional[str] = None
    contributions: Optional[str] = None
    techniques: Optional[str] = None
    historical_evidence: Optional[str] = None
    timeline_events: list[TimelineEventResponse] = []
