from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class BookmarkCreate(BaseModel):
    """Request payload to create or update a bookmark."""

    entity_type: str = Field(..., min_length=1, max_length=100)
    entity_id: int = Field(..., ge=1)
    note: Optional[str] = None


class BookmarkResponse(BaseModel):
    """Bookmark response schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    entity_type: str
    entity_id: int
    note: Optional[str] = None
    created_at: datetime


class CollectionItemCreate(BaseModel):
    """Request payload to add an entity item to a collection."""

    entity_type: str = Field(..., min_length=1, max_length=100)
    entity_id: int = Field(..., ge=1)


class CollectionItemResponse(BaseModel):
    """Collection item response schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    collection_id: int
    entity_type: str
    entity_id: int


class CollectionCreate(BaseModel):
    """Request payload to create a new user collection."""

    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None


class CollectionResponse(BaseModel):
    """User collection response schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    description: Optional[str] = None
    created_at: datetime
    items: list[CollectionItemResponse] = []


class RecentViewResponse(BaseModel):
    """Recently viewed entity response schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    entity_type: str
    entity_id: int
    viewed_at: datetime
