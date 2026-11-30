from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.models.media import MediaItem
from app.schemas.media import MediaItemResponse

router = APIRouter()


@router.get("/", response_model=list[MediaItemResponse])
def list_media_items(
    type: Optional[str] = None,
    topic_id: Optional[int] = None,
    q: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[MediaItem]:
    """List multimedia resources (audio, video, illustrations, diagrams)."""
    query = db.query(MediaItem)

    if type:
        query = query.filter(MediaItem.type.ilike(type.strip()))
    if topic_id is not None:
        query = query.filter(MediaItem.topic_id == topic_id)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                MediaItem.title.ilike(pattern),
                MediaItem.caption.ilike(pattern),
                MediaItem.transcript.ilike(pattern),
            )
        )

    return query.order_by(MediaItem.id.asc()).offset(skip).limit(limit).all()


@router.get("/{media_id}", response_model=MediaItemResponse)
def get_media_item(media_id: int, db: Session = Depends(get_db)) -> MediaItem:
    """Retrieve a single multimedia item by ID."""
    item = db.query(MediaItem).filter(MediaItem.id == media_id).first()
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media item not found",
        )
    return item
