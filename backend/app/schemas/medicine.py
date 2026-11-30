from typing import Any, Optional

from pydantic import BaseModel, ConfigDict


class MedicineListResponse(BaseModel):
    """Summary schema for listing medicinal substances."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    sanskrit_name: str
    botanical_name: Optional[str] = None
    family: Optional[str] = None
    english_name: Optional[str] = None
    parts_used: Optional[str] = None
    rasa: Optional[str] = None
    virya: Optional[str] = None
    image_url: Optional[str] = None


class MedicineDetailResponse(MedicineListResponse):
    """Detailed schema for a medicinal substance (Dravya)."""

    regional_names: Optional[Any] = None
    guna: Optional[str] = None
    vipaka: Optional[str] = None
    prabhava: Optional[str] = None
    karma: Optional[str] = None
    classical_uses: Optional[str] = None
    pharmacological_research: Optional[str] = None
    safety: Optional[str] = None
    habitat: Optional[str] = None
    geographical_distribution: Optional[str] = None


class FormulationResponse(BaseModel):
    """Compound classical formulation (Yoga / Kalpana) schema."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    type: Optional[str] = None
    ingredients: Optional[Any] = None
    preparation: Optional[str] = None
    indications: Optional[str] = None
    classical_reference: Optional[str] = None
    image_url: Optional[str] = None
