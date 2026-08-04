from fastapi import APIRouter, Query
from services.news import get_news

router = APIRouter()


@router.get("/news/{ticker}")
def news(ticker: str, limit: int = Query(10, ge=1, le=20)):
    return get_news(ticker, limit)
