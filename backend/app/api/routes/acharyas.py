from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user_optional, get_db
from app.core.image_catalog import pick_image
from app.models.acharya import Acharya
from app.models.bookmark import RecentView
from app.models.user import User

router = APIRouter()

# Approximate SVG map coordinates (x, y in 0..100% viewBox of India heritage map)
ORIGIN_COORDS: dict[str, dict[str, Any]] = {
    "varanasi": {"x": 57, "y": 41, "modern_state": "Uttar Pradesh", "center_name": "Kashi Surgical School"},
    "kashi": {"x": 57, "y": 41, "modern_state": "Uttar Pradesh", "center_name": "Kashi Surgical School"},
    "kashmir": {"x": 30, "y": 14, "modern_state": "Jammu & Kashmir / Punjab", "center_name": "Takshashila-Kashmir Tradition"},
    "panchanada": {"x": 27, "y": 22, "modern_state": "Punjab / Gandhara", "center_name": "Northwestern Medical Tradition"},
    "sindh": {"x": 16, "y": 39, "modern_state": "Sindh / Western India", "center_name": "Western Synthesis School"},
    "mathura": {"x": 42, "y": 34, "modern_state": "Uttar Pradesh / Haryana", "center_name": "Bhadanaka-Mathura Commentary School"},
    "ankola": {"x": 42, "y": 34, "modern_state": "North-Central India", "center_name": "Bhadanaka-Mathura Commentary School"},
    "bengal": {"x": 74, "y": 46, "modern_state": "West Bengal (Gauda)", "center_name": "Gauda Diagnostic Tradition"},
    "vidarbha": {"x": 44, "y": 55, "modern_state": "Maharashtra / Deccan", "center_name": "Deccan & Nalanda Rasashastra"},
    "kanakhal": {"x": 43, "y": 25, "modern_state": "Uttarakhand", "center_name": "Himalayan Pediatric Tradition"},
    "central": {"x": 46, "y": 45, "modern_state": "Madhya Pradesh", "center_name": "Central Indian Surgical Lineage"},
}


def _get_coords(birthplace: Optional[str], region: Optional[str]) -> dict[str, Any]:
    text = f"{birthplace or ''} {region or ''}".lower()
    for key, val in ORIGIN_COORDS.items():
        if key in text:
            return val
    return {"x": 50, "y": 45, "modern_state": "Indian Subcontinent", "center_name": "Classical Tradition"}


def _serialize_acharya(a: Acharya, include_timeline: bool = False) -> dict[str, Any]:
    coords = _get_coords(a.birthplace, a.region)
    data: dict[str, Any] = {
        "id": str(a.id),
        "slug": str(a.id),
        "name": a.name,
        "sanskrit_name": a.devanagari or a.sanskrit_name,
        "transliteration": a.sanskrit_name,
        "alternative_names": a.alternative_names,
        "period": a.period or "Classical Era",
        "birthplace": a.birthplace or "Ancient India",
        "region": a.region or "India",
        "guru_lineage": a.guru_lineage,
        "texts": [t.strip() for t in (a.alternative_names or "").split(",") if t.strip()],
        "contributions": [c.strip() for c in (a.contributions or "").split(";") if c.strip()],
        "techniques": [t.strip() for t in (a.techniques or "").split(",") if t.strip()],
        "biography": a.contributions or "",
        "historical_evidence": a.historical_evidence,
        "references": [a.historical_evidence] if a.historical_evidence else [],
        "image_url": pick_image("manuscripts", a.id) if (not a.image_url or a.image_url.startswith("/images/acharyas")) else a.image_url,
        "heritage_location": coords,
    }
    if include_timeline:
        data["timeline_events"] = [
            {
                "id": ev.id,
                "title": ev.title,
                "era": ev.era,
                "year_start": ev.year_start,
                "year_end": ev.year_end,
                "location": ev.location,
                "description": ev.description,
            }
            for ev in (a.timeline_events or [])
        ]
    return data


@router.get("/")
def list_acharyas(
    region: Optional[str] = None,
    q: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List historical Acharyas of Shalya Tantra with places of origin."""
    query = db.query(Acharya)

    if region:
        query = query.filter(Acharya.region.ilike(f"%{region.strip()}%"))
    term = search or q
    if term:
        pattern = f"%{term.strip()}%"
        query = query.filter(
            or_(
                Acharya.name.ilike(pattern),
                Acharya.sanskrit_name.ilike(pattern),
                Acharya.birthplace.ilike(pattern),
                Acharya.region.ilike(pattern),
                Acharya.alternative_names.ilike(pattern),
                Acharya.contributions.ilike(pattern),
                Acharya.techniques.ilike(pattern),
            )
        )

    items = query.order_by(Acharya.id.asc()).offset(skip).limit(limit).all()
    return [_serialize_acharya(a) for a in items]


@router.get("/{acharya_id}")
def get_acharya(
    acharya_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> dict[str, Any]:
    """Retrieve detailed biography, place of origin, contributions, and timeline events for an Acharya."""
    q = db.query(Acharya).options(joinedload(Acharya.timeline_events))
    if acharya_id.isdigit():
        acharya = q.filter(Acharya.id == int(acharya_id)).first()
    else:
        normalized = acharya_id.replace("-", " ").strip()
        acharya = q.filter(Acharya.name.ilike(f"%{normalized}%")).first()

    if acharya is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Acharya not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="acharya",
                entity_id=acharya.id,
            )
        )
        db.commit()

    return _serialize_acharya(acharya, include_timeline=True)
