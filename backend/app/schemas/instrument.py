from typing import Optional

from pydantic import BaseModel, ConfigDict


class InstrumentImageResponse(BaseModel):
    """Visual asset and attribution metadata for an instrument."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    instrument_id: int
    image_type: Optional[str] = None
    url: str
    source: Optional[str] = None
    licence: Optional[str] = None
    attribution: Optional[str] = None
    alt_text: Optional[str] = None


class InstrumentListResponse(BaseModel):
    """Summary schema for listing surgical instruments."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    devanagari: Optional[str] = None
    transliteration: Optional[str] = None
    type: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    material: Optional[str] = None
    dimensions: Optional[str] = None
    shape: Optional[str] = None
    modern_equivalent: Optional[str] = None
    image_url: Optional[str] = None
    model_3d_url: Optional[str] = None
    is_featured: bool = False


class InstrumentDetailResponse(InstrumentListResponse):
    """Detailed surgical instrument schema including historical context and images."""

    historical_origin: Optional[str] = None
    classical_description: Optional[str] = None
    uses: Optional[str] = None
    indications: Optional[str] = None
    images: list[InstrumentImageResponse] = []


class InstrumentCompareResponse(BaseModel):
    """Side-by-side comparison payload for multiple instruments."""

    model_config = ConfigDict(from_attributes=True)

    instruments: list[InstrumentDetailResponse]
    comparison_fields: list[str] = [
        "type",
        "category",
        "material",
        "dimensions",
        "shape",
        "modern_equivalent",
        "uses",
        "indications",
    ]
