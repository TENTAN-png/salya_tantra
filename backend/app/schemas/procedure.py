from typing import Optional

from pydantic import BaseModel, ConfigDict


class ProcedureStepResponse(BaseModel):
    """Sequential step within a surgical procedure."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    procedure_id: int
    step_number: int
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None


class ProcedureListResponse(BaseModel):
    """Summary schema for listing procedures."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sanskrit_name: Optional[str] = None
    devanagari: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    animation_url: Optional[str] = None


class ProcedureDetailResponse(ProcedureListResponse):
    """Detailed procedure schema including clinical context and steps."""

    indications: Optional[str] = None
    contraindications: Optional[str] = None
    historical_context: Optional[str] = None
    modern_comparison: Optional[str] = None
    steps: list[ProcedureStepResponse] = []
