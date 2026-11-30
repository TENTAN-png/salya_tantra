from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.models.timeline import TimelineEvent
from app.schemas.timeline import TimelineEventResponse

router = APIRouter()


@router.get("/", response_model=list[TimelineEventResponse])
def list_timeline_events(
    era: Optional[str] = None,
    acharya_id: Optional[int] = None,
    q: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[TimelineEvent]:
    """List historical timeline events in chronological order."""
    query = db.query(TimelineEvent)

    if era:
        query = query.filter(TimelineEvent.era.ilike(f"%{era.strip()}%"))
    if acharya_id is not None:
        query = query.filter(TimelineEvent.acharya_id == acharya_id)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                TimelineEvent.title.ilike(pattern),
                TimelineEvent.description.ilike(pattern),
                TimelineEvent.location.ilike(pattern),
                TimelineEvent.era.ilike(pattern),
            )
        )

    return (
        query.order_by(
            TimelineEvent.year_start.asc().nullslast(), TimelineEvent.id.asc()
        )
        .offset(skip)
        .limit(limit)
        .all()
    )
