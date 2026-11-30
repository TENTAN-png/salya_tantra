from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_db
from app.models.anatomy import AnatomyStructure, AnatomySystem, MarmaPoint
from app.schemas.anatomy import (
    AnatomyStructureResponse,
    AnatomySystemResponse,
    MarmaPointResponse,
)

router = APIRouter()


@router.get("/systems", response_model=list[AnatomySystemResponse])
def list_anatomy_systems(
    db: Session = Depends(get_db),
) -> list[AnatomySystem]:
    """List all Sharira Rachana anatomical systems and their structures."""
    return (
        db.query(AnatomySystem)
        .options(joinedload(AnatomySystem.structures))
        .order_by(AnatomySystem.id.asc())
        .all()
    )


@router.get("/systems/{system_id}", response_model=AnatomySystemResponse)
def get_anatomy_system(
    system_id: int, db: Session = Depends(get_db)
) -> AnatomySystem:
    """Retrieve a single anatomical system with its structures."""
    system = (
        db.query(AnatomySystem)
        .options(joinedload(AnatomySystem.structures))
        .filter(AnatomySystem.id == system_id)
        .first()
    )
    if system is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Anatomy system not found",
        )
    return system


@router.get("/structures/{structure_id}", response_model=AnatomyStructureResponse)
def get_anatomy_structure(
    structure_id: int, db: Session = Depends(get_db)
) -> AnatomyStructure:
    """Retrieve a single anatomical structure."""
    structure = (
        db.query(AnatomyStructure)
        .filter(AnatomyStructure.id == structure_id)
        .first()
    )
    if structure is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Anatomy structure not found",
        )
    return structure


@router.get("/marma", response_model=list[MarmaPointResponse])
def list_marma_points(
    classification: Optional[str] = None,
    body_region: Optional[str] = None,
    structural_composition: Optional[str] = None,
    q: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(150, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[MarmaPoint]:
    """List vital anatomical points (Marmas) with optional filters."""
    query = db.query(MarmaPoint)

    if classification:
        query = query.filter(
            MarmaPoint.classification.ilike(f"%{classification.strip()}%")
        )
    if body_region:
        query = query.filter(
            MarmaPoint.body_region.ilike(f"%{body_region.strip()}%")
        )
    if structural_composition:
        query = query.filter(
            MarmaPoint.structural_composition.ilike(
                f"%{structural_composition.strip()}%"
            )
        )
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                MarmaPoint.name.ilike(pattern),
                MarmaPoint.sanskrit_name.ilike(pattern),
                MarmaPoint.location.ilike(pattern),
                MarmaPoint.clinical_significance.ilike(pattern),
            )
        )

    return query.order_by(MarmaPoint.id.asc()).offset(skip).limit(limit).all()


@router.get("/marma/{marma_id}", response_model=MarmaPointResponse)
def get_marma_point(
    marma_id: int, db: Session = Depends(get_db)
) -> MarmaPoint:
    """Retrieve a single Marma point by ID."""
    marma = db.query(MarmaPoint).filter(MarmaPoint.id == marma_id).first()
    if marma is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Marma point not found",
        )
    return marma
