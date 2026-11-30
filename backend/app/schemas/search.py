from typing import Optional

from pydantic import BaseModel, ConfigDict


class SearchResult(BaseModel):
    """Unified search result entry across Shalya Tantra entities."""

    model_config = ConfigDict(from_attributes=True)

    entity_type: str
    entity_id: int
    title: str
    sanskrit_name: Optional[str] = None
    subtitle: Optional[str] = None
    snippet: Optional[str] = None
    image_url: Optional[str] = None


class SearchResponse(BaseModel):
    """Aggregated global search response."""

    model_config = ConfigDict(from_attributes=True)

    query: str
    total: int
    results: list[SearchResult]
    counts_by_type: dict[str, int] = {}
