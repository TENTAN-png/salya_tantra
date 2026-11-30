from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, get_db
from app.models.bookmark import Bookmark, Collection, CollectionItem, RecentView
from app.models.user import User
from app.schemas.bookmark import (
    BookmarkCreate,
    BookmarkResponse,
    CollectionCreate,
    CollectionItemCreate,
    CollectionItemResponse,
    CollectionResponse,
    RecentViewResponse,
)

router = APIRouter()


@router.get("/", response_model=list[BookmarkResponse])
def list_bookmarks(
    entity_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Bookmark]:
    """List all bookmarks saved by the current user."""
    query = db.query(Bookmark).filter(Bookmark.user_id == current_user.id)
    if entity_type:
        query = query.filter(Bookmark.entity_type == entity_type.strip())
    return query.order_by(Bookmark.created_at.desc(), Bookmark.id.desc()).all()


@router.post(
    "/",
    response_model=BookmarkResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_bookmark(
    payload: BookmarkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Bookmark:
    """Create a bookmark for a knowledge entity (updates note if already bookmarked)."""
    entity_type = payload.entity_type.strip().lower()
    existing = (
        db.query(Bookmark)
        .filter(
            Bookmark.user_id == current_user.id,
            Bookmark.entity_type == entity_type,
            Bookmark.entity_id == payload.entity_id,
        )
        .first()
    )
    if existing is not None:
        if payload.note is not None:
            existing.note = payload.note
            db.commit()
            db.refresh(existing)
        return existing

    bookmark = Bookmark(
        user_id=current_user.id,
        entity_type=entity_type,
        entity_id=payload.entity_id,
        note=payload.note,
    )
    db.add(bookmark)
    db.commit()
    db.refresh(bookmark)
    return bookmark


@router.get("/collections", response_model=list[CollectionResponse])
def list_collections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Collection]:
    """List all collections created by the current user."""
    return (
        db.query(Collection)
        .options(joinedload(Collection.items))
        .filter(Collection.user_id == current_user.id)
        .order_by(Collection.created_at.desc(), Collection.id.desc())
        .all()
    )


@router.post(
    "/collections",
    response_model=CollectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_collection(
    payload: CollectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Collection:
    """Create a new study collection for the current user."""
    collection = Collection(
        user_id=current_user.id,
        name=payload.name.strip(),
        description=payload.description,
    )
    db.add(collection)
    db.commit()
    db.refresh(collection)
    return collection


@router.post(
    "/collections/{collection_id}/items",
    response_model=CollectionItemResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_collection_item(
    collection_id: int,
    payload: CollectionItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CollectionItem:
    """Add an entity item to a user-owned collection."""
    collection = (
        db.query(Collection).filter(Collection.id == collection_id).first()
    )
    if collection is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Collection not found",
        )
    if collection.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to modify this collection",
        )

    entity_type = payload.entity_type.strip().lower()
    existing = (
        db.query(CollectionItem)
        .filter(
            CollectionItem.collection_id == collection.id,
            CollectionItem.entity_type == entity_type,
            CollectionItem.entity_id == payload.entity_id,
        )
        .first()
    )
    if existing is not None:
        return existing

    item = CollectionItem(
        collection_id=collection.id,
        entity_type=entity_type,
        entity_id=payload.entity_id,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/recent", response_model=list[RecentViewResponse])
def list_recent_views(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[RecentView]:
    """List recently viewed knowledge entities for the current user."""
    return (
        db.query(RecentView)
        .filter(RecentView.user_id == current_user.id)
        .order_by(RecentView.viewed_at.desc(), RecentView.id.desc())
        .limit(limit)
        .all()
    )


@router.delete("/{bookmark_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bookmark(
    bookmark_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Delete a bookmark belonging to the current user."""
    bookmark = db.query(Bookmark).filter(Bookmark.id == bookmark_id).first()
    if bookmark is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bookmark not found",
        )
    if bookmark.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this bookmark",
        )

    db.delete(bookmark)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
