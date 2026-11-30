from typing import Optional

from pydantic import BaseModel, ConfigDict


class AnatomyStructureResponse(BaseModel):
    """Specific anatomical structure belonging to an anatomy system."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    system_id: int
    name: str
    sanskrit_name: Optional[str] = None
    description: Optional[str] = None
    clinical_relevance: Optional[str] = None
    model_url: Optional[str] = None


class AnatomySystemResponse(BaseModel):
    """Anatomical system (Sharira Rachana) schema with nested structures."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    model_url: Optional[str] = None
    structures: list[AnatomyStructureResponse] = []


class MarmaPointResponse(BaseModel):
    """Vital anatomical point (Marma) schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    devanagari: Optional[str] = None
    location: Optional[str] = None
    classification: Optional[str] = None
    structural_composition: Optional[str] = None
    clinical_significance: Optional[str] = None
    injury_description: Optional[str] = None
    body_region: Optional[str] = None
    dimension: Optional[str] = None
