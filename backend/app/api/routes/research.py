from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_db
from app.models.disease import Disease
from app.models.research import ResearchPaper
from app.models.topic import Topic

router = APIRouter()


def _serialize_paper(p: ResearchPaper) -> dict[str, Any]:
    return {
        "id": str(p.id),
        "title": p.title,
        "authors": [a.strip() for a in (p.authors or "").split(",") if a.strip()],
        "journal": p.journal,
        "year": p.year,
        "abstract": p.abstract or "",
        "doi": p.doi,
        "pmid": getattr(p, "pmid", None),
        "url": p.url,
        "source": p.source or "Local Library",
        "data_origin": "local" if (p.source or "").lower() == "local" else "cached",
        "keywords": [k.strip() for k in (getattr(p, "keywords", "") or "").split(",") if k.strip()],
        "study_type": getattr(p, "study_type", None) or p.evidence_grade,
        "related_topics": [t.title for t in (p.topics or [])],
        "related_diseases": [
            {"id": str(d.id), "name": d.english_name or d.sanskrit_name}
            for d in (p.diseases or [])
        ],
    }


@router.get("/")
@router.get("/papers")
def list_research_papers(
    q: Optional[str] = None,
    search: Optional[str] = None,
    year: Optional[int] = None,
    source: Optional[str] = None,
    evidence_grade: Optional[str] = None,
    topic_id: Optional[int] = None,
    disease_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """List research papers with optional metadata, topic, disease, and text filters."""
    query = db.query(ResearchPaper).options(
        joinedload(ResearchPaper.topics),
        joinedload(ResearchPaper.diseases),
    )

    if year is not None:
        query = query.filter(ResearchPaper.year == year)
    if source:
        query = query.filter(ResearchPaper.source.ilike(f"%{source.strip()}%"))
    if evidence_grade:
        query = query.filter(ResearchPaper.evidence_grade.ilike(f"%{evidence_grade.strip()}%"))
    if topic_id is not None:
        query = query.join(ResearchPaper.topics).filter(Topic.id == topic_id)
    if disease_id is not None:
        query = query.join(ResearchPaper.diseases).filter(Disease.id == disease_id)
    term = search or q
    if term:
        pattern = f"%{term.strip()}%"
        query = query.filter(
            or_(
                ResearchPaper.title.ilike(pattern),
                ResearchPaper.authors.ilike(pattern),
                ResearchPaper.journal.ilike(pattern),
                ResearchPaper.abstract.ilike(pattern),
                ResearchPaper.doi.ilike(pattern),
            )
        )

    total = query.count()
    items = (
        query.order_by(ResearchPaper.year.desc().nullslast(), ResearchPaper.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [_serialize_paper(p) for p in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": pages,
    }


@router.get("/trials")
def list_clinical_trials(
    q: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    return list_research_papers(q=q, search=search, source="ctri", page=page, page_size=page_size, db=db)


@router.get("/papers/{paper_id}")
@router.get("/{paper_id}")
def get_research_paper(paper_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    paper = (
        db.query(ResearchPaper)
        .options(joinedload(ResearchPaper.topics), joinedload(ResearchPaper.diseases))
        .filter(ResearchPaper.id == paper_id)
        .first()
    )
    if paper is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Research paper not found")
    return _serialize_paper(paper)
