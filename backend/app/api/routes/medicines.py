from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_user_optional, get_db
from app.core.image_catalog import pick_image
from app.models.bookmark import RecentView
from app.models.medicine import Formulation, Medicine
from app.models.user import User
from app.schemas.medicine import (
    FormulationResponse,
    MedicineDetailResponse,
    MedicineListResponse,
)

router = APIRouter()


@router.get("/", response_model=list[MedicineListResponse])
def list_medicines(
    q: Optional[str] = None,
    rasa: Optional[str] = None,
    virya: Optional[str] = None,
    family: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[Medicine]:
    """List single medicinal substances (Dravyas) with optional filters."""
    query = db.query(Medicine)

    if rasa:
        query = query.filter(Medicine.rasa.ilike(f"%{rasa.strip()}%"))
    if virya:
        query = query.filter(Medicine.virya.ilike(f"%{virya.strip()}%"))
    if family:
        query = query.filter(Medicine.family.ilike(f"%{family.strip()}%"))
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Medicine.sanskrit_name.ilike(pattern),
                Medicine.botanical_name.ilike(pattern),
                Medicine.english_name.ilike(pattern),
                Medicine.karma.ilike(pattern),
                Medicine.classical_uses.ilike(pattern),
            )
        )

    items = query.order_by(Medicine.sanskrit_name.asc()).offset(skip).limit(limit).all()
    for idx, item in enumerate(items):
        if not item.image_url:
            item.image_url = pick_image("plants", idx)
    return items


@router.get("/formulations", response_model=list[FormulationResponse])
def list_formulations(
    type: Optional[str] = None,
    q: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[Formulation]:
    """List compound classical formulations (Yogas)."""
    query = db.query(Formulation)

    if type:
        query = query.filter(Formulation.type.ilike(f"%{type.strip()}%"))
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Formulation.name.ilike(pattern),
                Formulation.sanskrit_name.ilike(pattern),
                Formulation.indications.ilike(pattern),
                Formulation.preparation.ilike(pattern),
            )
        )

    return query.order_by(Formulation.name.asc()).offset(skip).limit(limit).all()


@router.get("/formulations/{formulation_id}", response_model=FormulationResponse)
def get_formulation(
    formulation_id: int, db: Session = Depends(get_db)
) -> Formulation:
    """Retrieve a single compound formulation by ID."""
    formulation = (
        db.query(Formulation).filter(Formulation.id == formulation_id).first()
    )
    if formulation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Formulation not found",
        )
    return formulation


@router.get("/{medicine_id}", response_model=MedicineDetailResponse)
def get_medicine(
    medicine_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> Medicine:
    """Retrieve detailed Dravya monograph by ID."""
    medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="medicine",
                entity_id=medicine.id,
            )
        )
        db.commit()

    return medicine
