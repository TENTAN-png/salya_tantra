from typing import Any, Optional

from pydantic import BaseModel, ConfigDict

from app.schemas.instrument import InstrumentListResponse
from app.schemas.medicine import MedicineListResponse
from app.schemas.procedure import ProcedureListResponse


class DiseaseCategoryResponse(BaseModel):
    """Clinical category for grouping diseases."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: Optional[str] = None
    body_system: Optional[str] = None
    icon: Optional[str] = None
    sort_order: int = 0


class DiseaseListResponse(BaseModel):
    """Summary schema for listing diseases."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: Optional[int] = None
    sanskrit_name: str
    devanagari: Optional[str] = None
    english_name: Optional[str] = None
    transliteration: Optional[str] = None
    definition: Optional[str] = None
    modern_correlation: Optional[str] = None
    image_url: Optional[str] = None
    is_featured: bool = False
    category: Optional[DiseaseCategoryResponse] = None


class DiseaseDetailResponse(DiseaseListResponse):
    """Detailed disease schema including classical pathogenesis, management, and links."""

    nirukti: Optional[str] = None
    nidana: Optional[str] = None
    samprapti: Optional[str] = None
    purvarupa: Optional[str] = None
    rupa: Optional[str] = None
    lakshana: Optional[str] = None
    bheda: Optional[Any] = None
    samprapti_ghataka: Optional[str] = None
    pariksha: Optional[str] = None
    chikitsa: Optional[str] = None
    differential_diagnosis: Optional[str] = None
    sadhya_asadhyata: Optional[str] = None
    complications: Optional[str] = None
    pathya_apathya: Optional[str] = None
    instruments: list[InstrumentListResponse] = []
    medicines: list[MedicineListResponse] = []
    procedures: list[ProcedureListResponse] = []
