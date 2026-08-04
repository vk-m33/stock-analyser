from fastapi import APIRouter, Query
from services.market import get_history, get_info, get_analyst, get_combined
from services import finnhub

router = APIRouter()


@router.get("/stock/{ticker}/history")
def stock_history(ticker: str, period: str = Query("6mo")):
    return get_history(ticker, period)


@router.get("/stock/{ticker}/info")
def stock_info(ticker: str):
    return get_info(ticker)


@router.get("/stock/{ticker}/analyst")
def stock_analyst(ticker: str):
    return get_analyst(ticker)


@router.get("/stock/{ticker}/quote")
def stock_quote(ticker: str):
    return finnhub.get_quote(ticker)


@router.get("/stock/{ticker}/intraday")
def stock_intraday(ticker: str):
    return finnhub.get_intraday(ticker)


@router.get("/stock/{ticker}")
def stock_full(ticker: str, period: str = Query("6mo")):
    """Returns history + info + analyst in one yfinance session."""
    return get_combined(ticker, period)
