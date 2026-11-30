from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_db
from app.models.text import Adhyaya, ClassicalText, Shloka, Sthana
from app.schemas.text import (
    AdhyayaResponse,
    ClassicalTextResponse,
    ShlokaDetailResponse,
    ShlokaResponse,
    SthanaResponse,
)

router = APIRouter()


@router.get("/", response_model=list[ClassicalTextResponse])
def list_classical_texts(db: Session = Depends(get_db)) -> list[ClassicalText]:
    """List all classical Ayurvedic texts with their Sthanas."""
    return (
        db.query(ClassicalText)
        .options(joinedload(ClassicalText.sthanas))
        .order_by(ClassicalText.id.asc())
        .all()
    )


@router.get("/shlokas/search", response_model=list[ShlokaResponse])
def search_shlokas(
    q: str = Query(..., min_length=1),
    text_id: Optional[int] = None,
    sthana_id: Optional[int] = None,
    adhyaya_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> list[Shloka]:
    """Search Sanskrit verses across text, transliteration, translations, and commentary."""
    pattern = f"%{q.strip()}%"
    query = db.query(Shloka).filter(
        or_(
            Shloka.sanskrit_text.ilike(pattern),
            Shloka.transliteration.ilike(pattern),
            Shloka.word_meanings.ilike(pattern),
            Shloka.translation_en.ilike(pattern),
            Shloka.translation_hi.ilike(pattern),
            Shloka.commentary.ilike(pattern),
            Shloka.verse_number.ilike(pattern),
        )
    )

    if adhyaya_id is not None:
        query = query.filter(Shloka.adhyaya_id == adhyaya_id)
    elif sthana_id is not None:
        query = query.join(Shloka.adhyaya).filter(
            Adhyaya.sthana_id == sthana_id
        )
    elif text_id is not None:
        query = (
            query.join(Shloka.adhyaya)
            .join(Adhyaya.sthana)
            .filter(Sthana.text_id == text_id)
        )

    return query.order_by(Shloka.id.asc()).offset(skip).limit(limit).all()


@router.get("/shlokas/{shloka_id}", response_model=ShlokaDetailResponse)
def get_shloka(
    shloka_id: int, db: Session = Depends(get_db)
) -> ShlokaDetailResponse:
    """Retrieve a single Shloka with parent Adhyaya, Sthana, and ClassicalText context."""
    shloka = (
        db.query(Shloka)
        .options(
            joinedload(Shloka.adhyaya)
            .joinedload(Adhyaya.sthana)
            .joinedload(Sthana.classical_text)
        )
        .filter(Shloka.id == shloka_id)
        .first()
    )
    if shloka is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shloka not found",
        )

    adhyaya = shloka.adhyaya
    sthana = adhyaya.sthana if adhyaya else None
    text = sthana.classical_text if sthana else None

    return ShlokaDetailResponse(
        id=shloka.id,
        adhyaya_id=shloka.adhyaya_id,
        verse_number=shloka.verse_number,
        sanskrit_text=shloka.sanskrit_text,
        transliteration=shloka.transliteration,
        word_meanings=shloka.word_meanings,
        translation_en=shloka.translation_en,
        translation_hi=shloka.translation_hi,
        commentary=shloka.commentary,
        adhyaya_name=adhyaya.name if adhyaya else None,
        adhyaya_number=adhyaya.number if adhyaya else None,
        sthana_id=sthana.id if sthana else None,
        sthana_name=sthana.name if sthana else None,
        text_id=text.id if text else None,
        text_name=text.name if text else None,
    )


@router.get("/{text_id}", response_model=ClassicalTextResponse)
def get_classical_text(
    text_id: int, db: Session = Depends(get_db)
) -> ClassicalText:
    """Retrieve a classical text and its Sthanas."""
    text = (
        db.query(ClassicalText)
        .options(joinedload(ClassicalText.sthanas))
        .filter(ClassicalText.id == text_id)
        .first()
    )
    if text is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Classical text not found",
        )
    return text


@router.get("/{text_id}/sthanas/{sthana_id}", response_model=SthanaResponse)
def get_sthana(
    text_id: int, sthana_id: int, db: Session = Depends(get_db)
) -> Sthana:
    """Retrieve a Sthana within a classical text along with its Adhyayas."""
    sthana = (
        db.query(Sthana)
        .options(joinedload(Sthana.adhyayas))
        .filter(Sthana.id == sthana_id, Sthana.text_id == text_id)
        .first()
    )
    if sthana is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sthana not found",
        )
    return sthana


@router.get(
    "/{text_id}/sthanas/{sthana_id}/adhyayas/{adhyaya_id}",
    response_model=AdhyayaResponse,
)
def get_adhyaya(
    text_id: int,
    sthana_id: int,
    adhyaya_id: int,
    db: Session = Depends(get_db),
) -> Adhyaya:
    """Retrieve an Adhyaya within a Sthana along with its Shlokas."""
    adhyaya = (
        db.query(Adhyaya)
        .join(Adhyaya.sthana)
        .options(joinedload(Adhyaya.shlokas))
        .filter(
            Adhyaya.id == adhyaya_id,
            Adhyaya.sthana_id == sthana_id,
            Sthana.text_id == text_id,
        )
        .first()
    )
    if adhyaya is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Adhyaya not found",
        )
    return adhyaya
