from typing import Optional

from pydantic import BaseModel, ConfigDict


class MediaItemResponse(BaseModel):
    """Audio, video, illustration, or diagram item schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    type: str
    url: str
    duration: Optional[str] = None
    transcript: Optional[str] = None
    caption: Optional[str] = None
    source: Optional[str] = None
    attribution: Optional[str] = None
    licence: Optional[str] = None
    alt_text: Optional[str] = None
    topic_id: Optional[int] = None
