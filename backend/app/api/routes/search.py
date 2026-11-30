from typing import Any, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.models.acharya import Acharya
from app.models.disease import Disease
from app.models.instrument import Instrument
from app.models.medicine import Medicine
from app.models.procedure import Procedure
from app.models.text import Shloka
from app.models.topic import Topic

router = APIRouter()


def _truncate(text: Optional[str], max_len: int = 180) -> Optional[str]:
    if not text:
        return None
    cleaned = " ".join(text.split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 3].rstrip() + "..."


@router.get("/")
def global_search(
    q: str = Query(..., min_length=1, description="Search query string"),
    entity_type: Optional[str] = Query(None),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Global search returning navigable URLs for every module."""
    term = q.strip()
    pattern = f"%{term}%"
    target_type = entity_type.strip().lower() if entity_type else None

    results: list[dict[str, Any]] = []
    counts_by_type: dict[str, int] = {}

    if target_type in (None, "topic", "topics", "knowledge"):
        topics = (
            db.query(Topic)
            .filter(
                or_(
                    Topic.title.ilike(pattern),
                    Topic.sanskrit_name.ilike(pattern),
                    Topic.devanagari.ilike(pattern),
                    Topic.summary.ilike(pattern),
                    Topic.content.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["knowledge"] = len(topics)
        for item in topics:
            results.append({
                "id": str(item.id),
                "entity_type": "knowledge",
                "title": item.title,
                "sanskrit_title": item.devanagari or item.sanskrit_name,
                "subtitle": item.transliteration,
                "snippet": _truncate(item.summary or item.definition),
                "url": f"/knowledge?q={item.title}",
            })

    if target_type in (None, "instrument", "instruments"):
        instruments = (
            db.query(Instrument)
            .filter(
                or_(
                    Instrument.name.ilike(pattern),
                    Instrument.sanskrit_name.ilike(pattern),
                    Instrument.transliteration.ilike(pattern),
                    Instrument.description.ilike(pattern),
                    Instrument.uses.ilike(pattern),
                    Instrument.modern_equivalent.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["instrument"] = len(instruments)
        for item in instruments:
            results.append({
                "id": str(item.id),
                "entity_type": "instrument",
                "title": item.name,
                "sanskrit_title": item.devanagari or item.sanskrit_name,
                "subtitle": item.type or item.category,
                "snippet": _truncate(item.description or item.uses),
                "url": f"/instruments/{item.id}",
            })

    if target_type in (None, "procedure", "procedures"):
        procedures = (
            db.query(Procedure)
            .filter(
                or_(
                    Procedure.name.ilike(pattern),
                    Procedure.sanskrit_name.ilike(pattern),
                    Procedure.description.ilike(pattern),
                    Procedure.indications.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["procedure"] = len(procedures)
        for item in procedures:
            results.append({
                "id": str(item.id),
                "entity_type": "procedure",
                "title": item.name,
                "sanskrit_title": item.devanagari or item.sanskrit_name,
                "subtitle": item.type,
                "snippet": _truncate(item.description or item.indications),
                "url": f"/procedures/{item.id}",
            })

    if target_type in (None, "disease", "diseases"):
        diseases = (
            db.query(Disease)
            .filter(
                or_(
                    Disease.sanskrit_name.ilike(pattern),
                    Disease.english_name.ilike(pattern),
                    Disease.transliteration.ilike(pattern),
                    Disease.definition.ilike(pattern),
                    Disease.modern_correlation.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["disease"] = len(diseases)
        for item in diseases:
            results.append({
                "id": str(item.id),
                "entity_type": "disease",
                "title": item.english_name or item.sanskrit_name,
                "sanskrit_title": item.devanagari or item.sanskrit_name,
                "subtitle": item.modern_correlation,
                "snippet": _truncate(item.definition or item.lakshana),
                "url": f"/diseases/{item.id}",
            })

    if target_type in (None, "medicine", "medicines", "plant"):
        medicines = (
            db.query(Medicine)
            .filter(
                or_(
                    Medicine.sanskrit_name.ilike(pattern),
                    Medicine.botanical_name.ilike(pattern),
                    Medicine.english_name.ilike(pattern),
                    Medicine.classical_uses.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["plant"] = len(medicines)
        for item in medicines:
            results.append({
                "id": str(item.id),
                "entity_type": "plant",
                "title": item.english_name or item.sanskrit_name,
                "sanskrit_title": item.sanskrit_name,
                "subtitle": item.botanical_name,
                "snippet": _truncate(item.classical_uses or item.karma),
                "url": "/plants",
            })

    if target_type in (None, "acharya", "acharyas"):
        acharyas = (
            db.query(Acharya)
            .filter(
                or_(
                    Acharya.name.ilike(pattern),
                    Acharya.sanskrit_name.ilike(pattern),
                    Acharya.birthplace.ilike(pattern),
                    Acharya.region.ilike(pattern),
                    Acharya.contributions.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["acharya"] = len(acharyas)
        for item in acharyas:
            results.append({
                "id": str(item.id),
                "entity_type": "acharya",
                "title": item.name,
                "sanskrit_title": item.devanagari or item.sanskrit_name,
                "subtitle": f"{item.birthplace or ''} · {item.period or ''}".strip(" ·"),
                "snippet": _truncate(item.contributions),
                "url": f"/acharyas/{item.id}",
            })

    if target_type in (None, "shloka", "shlokas"):
        shlokas = (
            db.query(Shloka)
            .filter(
                or_(
                    Shloka.sanskrit_text.ilike(pattern),
                    Shloka.transliteration.ilike(pattern),
                    Shloka.translation_en.ilike(pattern),
                    Shloka.commentary.ilike(pattern),
                    Shloka.verse_number.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )
        counts_by_type["shloka"] = len(shlokas)
        for item in shlokas:
            results.append({
                "id": str(item.id),
                "entity_type": "shloka",
                "title": f"Sushruta Samhita {item.verse_number or item.id}",
                "sanskrit_title": _truncate(item.sanskrit_text, 60),
                "subtitle": item.transliteration,
                "snippet": _truncate(item.translation_en or item.commentary),
                "url": "/samhita",
            })

    return {
        "query": term,
        "total": len(results),
        "results": results,
        "counts_by_type": counts_by_type,
    }
