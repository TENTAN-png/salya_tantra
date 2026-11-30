from typing import Optional

from pydantic import BaseModel, ConfigDict


class ShlokaResponse(BaseModel):
    """Sanskrit verse (Shloka) with translations and commentary."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    adhyaya_id: Optional[int] = None
    verse_number: Optional[str] = None
    sanskrit_text: str
    transliteration: Optional[str] = None
    word_meanings: Optional[str] = None
    translation_en: Optional[str] = None
    translation_hi: Optional[str] = None
    commentary: Optional[str] = None


class AdhyayaSummary(BaseModel):
    """Lightweight chapter summary without nested shlokas."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    sthana_id: int
    number: int
    name: str
    topic_summary: Optional[str] = None
    sort_order: int = 0


class AdhyayaResponse(AdhyayaSummary):
    """Chapter (Adhyaya) schema including its verses."""

    shlokas: list[ShlokaResponse] = []


class SthanaSummary(BaseModel):
    """Lightweight section summary without nested chapters."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    text_id: int
    name: str
    description: Optional[str] = None
    sort_order: int = 0


class SthanaResponse(SthanaSummary):
    """Major section (Sthana) schema including its chapters."""

    adhyayas: list[AdhyayaSummary] = []


class ClassicalTextResponse(BaseModel):
    """Classical Ayurvedic treatise (Samhita) schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    author: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    sthanas: list[SthanaSummary] = []


class ShlokaDetailResponse(ShlokaResponse):
    """Detailed Shloka schema including parent Adhyaya, Sthana, and ClassicalText info."""

    adhyaya_name: Optional[str] = None
    adhyaya_number: Optional[int] = None
    sthana_id: Optional[int] = None
    sthana_name: Optional[str] = None
    text_id: Optional[int] = None
    text_name: Optional[str] = None
