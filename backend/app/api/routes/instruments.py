import random
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user_optional, get_db
from app.core.image_catalog import pick_image
from app.models.bookmark import RecentView
from app.models.instrument import Instrument
from app.models.user import User

router = APIRouter()


def _infer_procedural_model(name: str) -> str:
    n = (name or "").lower()
    for key in ("svastika", "sandamsha", "mandalagra", "shalaka", "nadi", "karapatra"):
        if key in n:
            return key
    return "default"


def _split_list(value: Optional[str]) -> list[str]:
    if not value:
        return []
    return [part.strip() for part in value.split(",") if part.strip()]


def _serialize_instrument(inst: Instrument, include_relations: bool = False) -> dict[str, Any]:
    inst_type = (inst.type or "Yantra").capitalize()
    data: dict[str, Any] = {
        "id": str(inst.id),
        "slug": str(inst.id),
        "name": inst.name,
        "sanskrit_name": inst.devanagari or inst.sanskrit_name or inst.name,
        "devanagari": inst.devanagari,
        "transliteration": inst.transliteration,
        "type": inst.type,
        "instrument_type": inst_type,
        "category": inst.category,
        "subcategory": inst.category,
        "description": inst.description or "",
        "short_description": inst.description or "",
        "classical_description": inst.classical_description or inst.description or "",
        "material": inst.material,
        "dimensions": inst.dimensions,
        "dimensions_classical": inst.dimensions,
        "shape": inst.shape,
        "animal_resemblance": inst.shape,
        "historical_origin": inst.historical_origin,
        "historical_reference": inst.historical_origin or "Sushruta Samhita Sutrasthana",
        "modern_equivalent": inst.modern_equivalent,
        "uses": inst.uses,
        "primary_uses": _split_list(inst.uses),
        "shastra_karma_types": _split_list(inst.indications or inst.uses),
        "image_url": inst.image_url or pick_image("instruments", inst.id, "manuscripts"),
        "model_url": inst.model_3d_url,
        "model_3d_url": inst.model_3d_url,
        "procedural_model_type": _infer_procedural_model(inst.name),
        "is_featured": inst.is_featured,
    }
    if include_relations:
        data["related_procedures"] = [
            {
                "id": str(p.id),
                "slug": str(p.id),
                "name": p.name,
                "sanskrit_name": p.devanagari or p.sanskrit_name,
                "category": p.type or "Shastra Karma",
            }
            for p in (inst.procedures or [])
        ]
        data["related_diseases"] = [
            {
                "id": str(d.id),
                "slug": str(d.id),
                "name_english": d.english_name or d.sanskrit_name,
                "name_sanskrit": d.devanagari or d.sanskrit_name,
            }
            for d in (inst.diseases or [])
        ]
    return data


def _resolve_instrument(db: Session, slug_or_id: str) -> Optional[Instrument]:
    q = db.query(Instrument).options(
        joinedload(Instrument.images),
        joinedload(Instrument.procedures),
        joinedload(Instrument.diseases),
    )
    if slug_or_id.isdigit():
        return q.filter(Instrument.id == int(slug_or_id)).first()
    normalized = slug_or_id.replace("-", " ").strip()
    return q.filter(Instrument.name.ilike(f"%{normalized}%")).first()


@router.get("/")
def list_instruments(
    type: Optional[str] = None,
    instrument_type: Optional[str] = None,
    category: Optional[str] = None,
    q: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List surgical instruments with optional type, category, and search filters."""
    query = db.query(Instrument)

    effective_type = instrument_type or type
    if effective_type:
        query = query.filter(Instrument.type.ilike(effective_type.strip()))
    if category:
        query = query.filter(Instrument.category.ilike(category.strip()))
    if featured is not None:
        query = query.filter(Instrument.is_featured == featured)
    term = search or q
    if term:
        pattern = f"%{term.strip()}%"
        query = query.filter(
            or_(
                Instrument.name.ilike(pattern),
                Instrument.sanskrit_name.ilike(pattern),
                Instrument.transliteration.ilike(pattern),
                Instrument.description.ilike(pattern),
                Instrument.uses.ilike(pattern),
                Instrument.modern_equivalent.ilike(pattern),
            )
        )

    items = query.order_by(Instrument.id.asc()).offset(skip).limit(limit).all()
    return [_serialize_instrument(i) for i in items]


@router.get("/featured")
def list_featured_instruments(
    limit: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List featured surgical instruments."""
    items = (
        db.query(Instrument)
        .filter(Instrument.is_featured.is_(True))
        .order_by(Instrument.id.asc())
        .limit(limit)
        .all()
    )
    return [_serialize_instrument(i) for i in items]


@router.get("/compare")
def compare_instruments(
    ids: Optional[list[str]] = Query(None),
    slugs: Optional[str] = Query(None),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Compare two or more surgical instruments side by side."""
    raw_items: list[str] = []
    if ids:
        raw_items.extend(ids)
    if slugs:
        raw_items.append(slugs)

    parsed_ids: list[int] = []
    for item in raw_items:
        for part in item.split(","):
            part = part.strip()
            if part and part.isdigit() and int(part) not in parsed_ids:
                parsed_ids.append(int(part))

    if not parsed_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one instrument ID must be provided",
        )

    instruments = (
        db.query(Instrument)
        .options(
            joinedload(Instrument.images),
            joinedload(Instrument.procedures),
            joinedload(Instrument.diseases),
        )
        .filter(Instrument.id.in_(parsed_ids))
        .all()
    )
    if not instruments:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No matching instruments found",
        )

    by_id = {inst.id: inst for inst in instruments}
    ordered = [by_id[i] for i in parsed_ids if i in by_id]

    return {
        "instruments": [_serialize_instrument(inst, include_relations=True) for inst in ordered],
        "comparison_fields": [
            "instrument_type",
            "subcategory",
            "material",
            "dimensions_classical",
            "shape",
            "modern_equivalent",
            "primary_uses",
            "historical_reference",
        ],
    }


@router.get("/quiz")
def get_instrument_quiz(
    count: int = Query(5, ge=1, le=20),
    type: Optional[str] = None,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Generate a multiple-choice identification quiz from seeded instruments."""
    query = db.query(Instrument)
    if type:
        query = query.filter(Instrument.type.ilike(type.strip()))
    instruments = query.all()

    if not instruments:
        return {"total": 0, "questions": []}

    selected = random.sample(instruments, min(count, len(instruments)))
    all_names = [inst.name for inst in instruments]

    questions: list[dict[str, Any]] = []
    for inst in selected:
        distractors = [n for n in all_names if n != inst.name]
        sampled_distractors = random.sample(distractors, min(3, len(distractors)))
        options = [inst.name] + sampled_distractors
        random.shuffle(options)

        prompt_detail = inst.description or inst.uses or inst.classical_description
        questions.append(
            {
                "instrument_id": inst.id,
                "question": (
                    f"Identify the {inst.type or 'surgical instrument'} ({inst.sanskrit_name or inst.name})"
                    if inst.sanskrit_name and inst.sanskrit_name != inst.name
                    else f"Which surgical instrument matches: {prompt_detail or inst.name}?"
                ),
                "description": prompt_detail,
                "sanskrit_name": inst.sanskrit_name,
                "category": inst.category,
                "type": inst.type,
                "image_url": inst.image_url,
                "options": options,
                "correct_answer": inst.name,
            }
        )

    return {"total": len(questions), "questions": questions}


@router.get("/{instrument_id}")
def get_instrument(
    instrument_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> dict[str, Any]:
    """Retrieve full details for a single surgical instrument including related procedures and diseases."""
    instrument = _resolve_instrument(db, instrument_id)
    if instrument is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Instrument not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="instrument",
                entity_id=instrument.id,
            )
        )
        db.commit()

    return _serialize_instrument(instrument, include_relations=True)
