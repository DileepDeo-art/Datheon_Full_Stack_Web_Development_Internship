from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SearchHistory
from app.schemas import HistoryListResponse
from app.security import resolve_user_id

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("", response_model=HistoryListResponse)
def get_history(
    limit: int = Query(default=15, ge=1, le=50),
    user_id: str = Depends(resolve_user_id),
    db: Session = Depends(get_db),
) -> HistoryListResponse:
    stmt = (
        select(SearchHistory)
        .where(SearchHistory.user_id == user_id)
        .order_by(SearchHistory.searched_at.desc())
        .limit(limit)
    )
    items = list(db.scalars(stmt).all())
    return HistoryListResponse(count=len(items), items=items)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_history(
    user_id: str = Depends(resolve_user_id),
    db: Session = Depends(get_db),
) -> Response:
    db.execute(delete(SearchHistory).where(SearchHistory.user_id == user_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
