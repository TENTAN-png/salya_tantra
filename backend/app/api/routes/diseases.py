from collections import defaultdict
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user_optional, get_db
from app.core.image_catalog import pick_image
from app.models.bookmark import RecentView
from app.models.disease import Disease, DiseaseCategory
from app.models.user import User

router = APIRouter()


def _split_list(value: Optional[str]) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def _serialize_disease(d: Disease, include_relations: bool = False) -> dict[str, Any]:
    cat_name = d.category.name if d.category else "Shalya Vyadhi"
    body_sys = d.category.body_system if d.category and d.category.body_system else "General Surgical"
    data: dict[str, Any] = {
        "id": str(d.id),
        "slug": str(d.id),
        "name_sanskrit": d.devanagari or d.sanskrit_name,
        "name_english": d.english_name or d.sanskrit_name,
        "sanskrit_name": d.sanskrit_name,
        "transliteration": d.transliteration,
        "synonyms": [],
        "category": cat_name,
        "body_system": body_sys,
        "definition_nirukti": d.nirukti or d.definition,
        "classical_description": d.definition or d.samprapti or "",
        "nidana": _split_list(d.nidana),
        "samprapti": d.samprapti,
        "purvarupa": _split_list(d.purvarupa),
        "rupa": _split_list(d.rupa or d.lakshana),
        "bheda": d.bheda if isinstance(d.bheda, list) else _split_list(str(d.bheda) if d.bheda else ""),
        "dosha_involvement": ["Vata", "Pitta", "Kapha"],
        "dushya_involvement": ["Rakta", "Mamsa"],
        "marma_involvement": [],
        "sadhya_asadhyata": d.sadhya_asadhyata or "Krichrasadhya",
        "chikitsa_siddhanta": d.chikitsa or "",
        "modern_correlation": d.modern_correlation,
        "image_url": d.image_url or pick_image("anatomy", d.id, "manuscripts"),
        "classical_reference": "Sushruta Samhita Nidanasthana / Chikitsasthana",
        "related_procedures": [p.name for p in (d.procedures or [])],
        "related_instruments": [i.name for i in (d.instruments or [])],
        "formulations": [m.sanskrit_name for m in (d.medicines or [])],
    }
    if include_relations:
        data["linked_procedures"] = [
            {
                "id": str(p.id),
                "slug": str(p.id),
                "name": p.name,
                "sanskrit_name": p.devanagari or p.sanskrit_name,
            }
            for p in (d.procedures or [])
        ]
        data["linked_instruments"] = [
            {
                "id": str(i.id),
                "slug": str(i.id),
                "name": i.name,
                "sanskrit_name": i.devanagari or i.sanskrit_name,
                "type": (i.type or "Shastra").capitalize(),
            }
            for i in (d.instruments or [])
        ]
        data["linked_medicines"] = [
            {
                "id": str(m.id),
                "sanskrit_name": m.sanskrit_name,
                "botanical_name": m.botanical_name or "",
                "english_name": m.english_name or "",
            }
            for m in (d.medicines or [])
        ]
        data["linked_research"] = [
            {
                "id": str(r.id),
                "title": r.title,
                "source": r.source or "PubMed",
                "year": r.year,
            }
            for r in (d.research_papers or [])
        ]
    return data


@router.get("/")
def list_diseases(
    category_id: Optional[int] = None,
    category_slug: Optional[str] = None,
    body_system: Optional[str] = None,
    q: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List Shalya Tantra diseases with optional category, body system, and search filters."""
    query = db.query(Disease).options(joinedload(Disease.category))

    if category_id is not None:
        query = query.filter(Disease.category_id == category_id)
    if category_slug:
        query = query.join(Disease.category).filter(DiseaseCategory.slug == category_slug)
    if body_system:
        query = query.join(Disease.category).filter(
            DiseaseCategory.body_system.ilike(f"%{body_system.strip()}%")
        )
    if featured is not None:
        query = query.filter(Disease.is_featured == featured)
    term = search or q
    if term:
        pattern = f"%{term.strip()}%"
        query = query.filter(
            or_(
                Disease.sanskrit_name.ilike(pattern),
                Disease.english_name.ilike(pattern),
                Disease.transliteration.ilike(pattern),
                Disease.definition.ilike(pattern),
                Disease.modern_correlation.ilike(pattern),
                Disease.lakshana.ilike(pattern),
            )
        )

    items = query.order_by(Disease.sanskrit_name.asc()).offset(skip).limit(limit).all()
    return [_serialize_disease(d) for d in items]


@router.get("/categories")
def list_disease_categories(db: Session = Depends(get_db)):
    return (
        db.query(DiseaseCategory)
        .order_by(DiseaseCategory.sort_order.asc(), DiseaseCategory.id.asc())
        .all()
    )


@router.get("/index/az")
def get_disease_az_index(db: Session = Depends(get_db)) -> dict[str, list[dict[str, Any]]]:
    diseases = (
        db.query(Disease)
        .options(joinedload(Disease.category))
        .order_by(Disease.sanskrit_name.asc())
        .all()
    )
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for disease in diseases:
        name = (disease.sanskrit_name or "").strip()
        first_char = name[0].upper() if name and name[0].isalpha() else "#"
        grouped[first_char].append(_serialize_disease(disease))
    return dict(sorted(grouped.items()))


@router.get("/{disease_id}")
def get_disease(
    disease_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> dict[str, Any]:
    """Retrieve complete disease details including linked instruments, medicines, procedures, and research."""
    q = db.query(Disease).options(
        joinedload(Disease.category),
        joinedload(Disease.instruments),
        joinedload(Disease.medicines),
        joinedload(Disease.procedures),
        joinedload(Disease.research_papers),
    )
    if disease_id.isdigit():
        disease = q.filter(Disease.id == int(disease_id)).first()
    else:
        normalized = disease_id.replace("-", " ").strip()
        disease = q.filter(
            or_(
                Disease.sanskrit_name.ilike(f"%{normalized}%"),
                Disease.english_name.ilike(f"%{normalized}%"),
            )
        ).first()

    if disease is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disease not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="disease",
                entity_id=disease.id,
            )
        )
        db.commit()

    return _serialize_disease(disease, include_relations=True)
