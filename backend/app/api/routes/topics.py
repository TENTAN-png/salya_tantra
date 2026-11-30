from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user_optional, get_db
from app.models.bookmark import RecentView
from app.models.topic import Category, Topic
from app.models.user import User
from app.schemas.topic import (
    CategoryResponse,
    TopicDetailResponse,
    TopicListResponse,
)

router = APIRouter()


@router.get("/", response_model=list[TopicListResponse])
def list_topics(
    category_id: Optional[int] = None,
    category_slug: Optional[str] = None,
    q: Optional[str] = None,
    featured: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> list[Topic]:
    """List Shalya Tantra topics with optional category, search, and featured filters."""
    query = db.query(Topic).options(joinedload(Topic.category))

    if category_id is not None:
        query = query.filter(Topic.category_id == category_id)
    if category_slug:
        query = query.join(Topic.category).filter(Category.slug == category_slug)
    if featured is not None:
        query = query.filter(Topic.is_featured == featured)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Topic.title.ilike(pattern),
                Topic.sanskrit_name.ilike(pattern),
                Topic.transliteration.ilike(pattern),
                Topic.definition.ilike(pattern),
                Topic.summary.ilike(pattern),
            )
        )

    return query.order_by(Topic.id).offset(skip).limit(limit).all()


@router.get("/categories", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(get_db)) -> list[Category]:
    """List all knowledge categories ordered by sort_order."""
    return (
        db.query(Category)
        .order_by(Category.sort_order.asc(), Category.id.asc())
        .all()
    )


@router.get("/categories/{slug}")
def get_category_by_slug(
    slug: str, db: Session = Depends(get_db)
) -> dict[str, Any]:
    """Retrieve a category by slug along with its topics."""
    category = db.query(Category).filter(Category.slug == slug).first()
    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    topics = (
        db.query(Topic)
        .options(joinedload(Topic.category))
        .filter(Topic.category_id == category.id)
        .order_by(Topic.id.asc())
        .all()
    )
    return {
        "category": CategoryResponse.model_validate(category),
        "topics": [TopicListResponse.model_validate(t) for t in topics],
    }


@router.get("/featured", response_model=list[TopicListResponse])
def list_featured_topics(
    limit: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[Topic]:
    """List featured Shalya Tantra topics."""
    return (
        db.query(Topic)
        .options(joinedload(Topic.category))
        .filter(Topic.is_featured.is_(True))
        .order_by(Topic.id.asc())
        .limit(limit)
        .all()
    )


@router.get("/{topic_id}", response_model=TopicDetailResponse)
def get_topic(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
) -> Topic:
    """Retrieve full topic details including sections and classical references."""
    topic = (
        db.query(Topic)
        .options(
            joinedload(Topic.category),
            joinedload(Topic.contents),
            joinedload(Topic.references),
        )
        .filter(Topic.id == topic_id)
        .first()
    )
    if topic is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found",
        )

    if current_user is not None:
        db.add(
            RecentView(
                user_id=current_user.id,
                entity_type="topic",
                entity_id=topic.id,
            )
        )
        db.commit()

    return topic
