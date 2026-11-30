from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_

from app.api.deps import get_db
from app.core.image_catalog import pick_image
from app.models.topic import Topic, Category
from app.models.instrument import Instrument
from app.models.disease import Disease
from app.models.procedure import Procedure
from app.models.medicine import Medicine
from app.models.acharya import Acharya
from app.models.research import ResearchPaper
from app.models.text import Shloka
from app.models.anatomy import MarmaPoint

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.get("/stats")
def get_knowledge_stats(db: Session = Depends(get_db)):
    """Return aggregate counts matching frontend DashboardStats."""
    return {
        "procedures_count": db.query(Procedure).count(),
        "instruments_count": db.query(Instrument).count(),
        "diseases_count": db.query(Disease).count(),
        "shlokas_count": db.query(Shloka).count(),
        "research_count": db.query(ResearchPaper).count(),
        "plants_count": db.query(Medicine).count(),
        "glossary_count": db.query(Topic).count(),
        "acharyas_count": db.query(Acharya).count(),
        "marma_points_count": db.query(MarmaPoint).count(),
    }


def _serialize_topic(t: Topic) -> dict:
    cat_name = t.category.name if t.category else "Foundations"
    cat_slug = t.category.slug if t.category else "fundamentals"
    return {
        "id": str(t.id),
        "slug": str(t.id),
        "title": t.title,
        "sanskrit_title": t.devanagari or t.sanskrit_name,
        "sanskrit_name": t.sanskrit_name,
        "devanagari": t.devanagari,
        "transliteration": t.transliteration,
        "category": cat_name,
        "category_slug": cat_slug,
        "summary": t.summary or t.definition or "",
        "content": t.content or t.summary or "",
        "classical_reference": "Sushruta Samhita",
        "historical_note": t.transliteration,
        "educational_disclaimer": "Curated for academic and historical study of Shalya Tantra.",
        "tags": [cat_name, t.transliteration] if t.transliteration else [cat_name],
        "image_url": t.image_url or pick_image("manuscripts", t.id),
        "is_featured": t.is_featured,
    }


@router.get("/topics")
def list_knowledge_topics(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(24, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Topic).options(joinedload(Topic.category))
    if category:
        cat_pattern = f"%{category.strip()}%"
        matching_cats = (
            db.query(Category.id)
            .filter(
                or_(
                    Category.slug.ilike(cat_pattern),
                    Category.name.ilike(cat_pattern),
                )
            )
            .all()
        )
        cat_ids = [c[0] for c in matching_cats]
        if cat_ids:
            query = query.filter(Topic.category_id.in_(cat_ids))
        else:
            query = query.filter(
                or_(
                    Topic.title.ilike(cat_pattern),
                    Topic.summary.ilike(cat_pattern),
                    Topic.content.ilike(cat_pattern),
                )
            )
    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Topic.title.ilike(pattern),
                Topic.sanskrit_name.ilike(pattern),
                Topic.devanagari.ilike(pattern),
                Topic.transliteration.ilike(pattern),
                Topic.summary.ilike(pattern),
                Topic.content.ilike(pattern),
            )
        )
    total = query.count()
    items = query.order_by(Topic.id.asc()).offset((page - 1) * page_size).limit(page_size).all()
    pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [_serialize_topic(t) for t in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": pages,
    }


@router.get("/topics/{topic_id}")
def get_knowledge_topic(topic_id: str, db: Session = Depends(get_db)):
    if not topic_id.isdigit():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    topic = (
        db.query(Topic)
        .options(joinedload(Topic.category))
        .filter(Topic.id == int(topic_id))
        .first()
    )
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return _serialize_topic(topic)


@router.get("/acharyas")
def list_knowledge_acharyas(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Acharya)
    if category:
        query = query.filter(Acharya.region.ilike(f"%{category.strip()}%"))
    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Acharya.name.ilike(pattern),
                Acharya.sanskrit_name.ilike(pattern),
                Acharya.birthplace.ilike(pattern),
                Acharya.region.ilike(pattern),
                Acharya.contributions.ilike(pattern),
            )
        )
    total = query.count()
    items = query.order_by(Acharya.id.asc()).offset((page - 1) * page_size).limit(page_size).all()
    pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [
            {
                "id": str(a.id),
                "slug": str(a.id),
                "name": a.name,
                "sanskrit_name": a.devanagari or a.sanskrit_name,
                "period": a.period or "",
                "birthplace": a.birthplace or "",
                "region": a.region or "",
                "guru_lineage": a.guru_lineage or "",
                "texts": [t.strip() for t in (a.alternative_names or "").split(",") if t.strip()],
                "contributions": [c.strip() for c in (a.contributions or "").split(";") if c.strip()],
                "biography": a.contributions or "",
                "techniques": a.techniques or "",
                "references": [a.historical_evidence] if a.historical_evidence else [],
            }
            for a in items
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": pages,
    }


@router.get("/graph")
def get_knowledge_graph(db: Session = Depends(get_db)):
    """Return full relational graph of entities and M:M links for DBMS visualization."""
    instruments = db.query(Instrument).options(joinedload(Instrument.procedures), joinedload(Instrument.diseases)).all()
    procedures = db.query(Procedure).options(joinedload(Procedure.diseases), joinedload(Procedure.medicines)).all()
    diseases = db.query(Disease).options(joinedload(Disease.medicines)).all()
    medicines = db.query(Medicine).all()
    acharyas = db.query(Acharya).all()

    nodes = []
    edges = []

    for inst in instruments:
        nodes.append({"id": f"instrument-{inst.id}", "entity_id": inst.id, "type": "instrument", "label": inst.name, "sanskrit": inst.sanskrit_name, "url": f"/instruments/{inst.id}"})
        for p in inst.procedures:
            edges.append({"source": f"instrument-{inst.id}", "target": f"procedure-{p.id}", "relation": "USED_IN"})
        for d in inst.diseases:
            edges.append({"source": f"disease-{d.id}", "target": f"instrument-{inst.id}", "relation": "TREATED_WITH_INSTRUMENT"})

    for proc in procedures:
        nodes.append({"id": f"procedure-{proc.id}", "entity_id": proc.id, "type": "procedure", "label": proc.name, "sanskrit": proc.sanskrit_name, "url": f"/procedures/{proc.id}"})
        for d in proc.diseases:
            edges.append({"source": f"disease-{d.id}", "target": f"procedure-{proc.id}", "relation": "MANAGED_BY"})
        for m in proc.medicines:
            edges.append({"source": f"procedure-{proc.id}", "target": f"medicine-{m.id}", "relation": "USES_DRAVYA"})

    for dis in diseases:
        nodes.append({"id": f"disease-{dis.id}", "entity_id": dis.id, "type": "disease", "label": dis.english_name or dis.sanskrit_name, "sanskrit": dis.sanskrit_name, "url": f"/diseases/{dis.id}"})
        for m in dis.medicines:
            edges.append({"source": f"disease-{dis.id}", "target": f"medicine-{m.id}", "relation": "TREATED_WITH_DRAVYA"})

    for med in medicines:
        nodes.append({"id": f"medicine-{med.id}", "entity_id": med.id, "type": "medicine", "label": med.sanskrit_name, "sanskrit": med.botanical_name, "url": "/plants"})

    for ach in acharyas:
        nodes.append({"id": f"acharya-{ach.id}", "entity_id": ach.id, "type": "acharya", "label": ach.name, "sanskrit": ach.devanagari or ach.sanskrit_name, "url": f"/acharyas/{ach.id}"})

    return {
        "nodes": nodes,
        "edges": edges,
        "summary": {
            "total_nodes": len(nodes),
            "total_edges": len(edges),
            "instruments": len(instruments),
            "procedures": len(procedures),
            "diseases": len(diseases),
            "medicines": len(medicines),
            "acharyas": len(acharyas),
        },
    }
