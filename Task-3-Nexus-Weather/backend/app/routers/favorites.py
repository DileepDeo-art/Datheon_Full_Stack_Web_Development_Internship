from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Favorite
from app.schemas import FavoriteCreate, FavoriteOut, FavoritesListResponse
from app.security import resolve_user_id

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("", response_model=FavoritesListResponse)
def list_favorites(
    user_id: str = Depends(resolve_user_id),
    db: Session = Depends(get_db),
) -> FavoritesListResponse:
    stmt = (
        select(Favorite)
        .where(Favorite.user_id == user_id)
        .order_by(Favorite.created_at.desc())
    )
    items = list(db.scalars(stmt).all())
    return FavoritesListResponse(count=len(items), items=items)


@router.post("", response_model=FavoriteOut, status_code=status.HTTP_201_CREATED)
def add_favorite(
    payload: FavoriteCreate,
    user_id: str = Depends(resolve_user_id),
    db: Session = Depends(get_db),
) -> FavoriteOut:
    lat_key = round(payload.latitude, 2)
    lon_key = round(payload.longitude, 2)

    existing = db.scalar(
        select(Favorite).where(
            Favorite.user_id == user_id,
            Favorite.lat_key == lat_key,
            Favorite.lon_key == lon_key,
        )
    )
    if existing is not None:
        return existing

    fav = Favorite(
        user_id=user_id,
        city=payload.city.strip(),
        country=payload.country.strip(),
        admin1=payload.admin1.strip(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        lat_key=lat_key,
        lon_key=lon_key,
        timezone=payload.timezone.strip() or "auto",
    )
    db.add(fav)
    try:
        db.commit()
        db.refresh(fav)
    except IntegrityError:
        db.rollback()
        existing = db.scalar(
            select(Favorite).where(
                Favorite.user_id == user_id,
                Favorite.lat_key == lat_key,
                Favorite.lon_key == lon_key,
            )
        )
        if existing is not None:
            return existing
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Favorite already exists.",
        )
    return fav


@router.delete("/{favorite_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_favorite(
    favorite_id: int,
    user_id: str = Depends(resolve_user_id),
    db: Session = Depends(get_db),
) -> Response:
    fav = db.scalar(
        select(Favorite).where(
            Favorite.id == favorite_id,
            Favorite.user_id == user_id,
        )
    )
    if fav is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found.",
        )
    db.delete(fav)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
