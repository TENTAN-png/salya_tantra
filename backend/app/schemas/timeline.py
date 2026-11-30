from typing import Optional

from pydantic import BaseModel, ConfigDict


class TimelineEventResponse(BaseModel):
    """Historical milestone in the evolution of Shalya Tantra."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    year_start: Optional[int] = None
    year_end: Optional[int] = None
    era: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    acharya_id: Optional[int] = None
    location: Optional[str] = None
