from typing import Optional

from pydantic import BaseModel, ConfigDict


class CategoryResponse(BaseModel):
    """Top-level knowledge category schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    sort_order: int = 0
    image_url: Optional[str] = None


class TopicContentResponse(BaseModel):
    """Structured content section for a topic."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int
    section_type: str
    content: str
    sort_order: int = 0


class TopicReferenceResponse(BaseModel):
    """Classical textual citation for a topic."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    topic_id: int
    text_id: Optional[int] = None
    sthana: Optional[str] = None
    adhyaya: Optional[str] = None
    verse: Optional[str] = None
    commentary: Optional[str] = None


class TopicListResponse(BaseModel):
    """Summary schema for listing topics."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    title: str
    sanskrit_name: Optional[str] = None
    devanagari: Optional[str] = None
    transliteration: Optional[str] = None
    definition: Optional[str] = None
    summary: Optional[str] = None
    image_url: Optional[str] = None
    is_featured: bool = False
    category: Optional[CategoryResponse] = None


class TopicDetailResponse(TopicListResponse):
    """Detailed topic schema including full content, etymology, sections, and references."""

    etymology: Optional[str] = None
    content: Optional[str] = None
    contents: list[TopicContentResponse] = []
    references: list[TopicReferenceResponse] = []
