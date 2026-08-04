import math
import yfinance as yf
from fastapi import HTTPException


VALID_TICKER_CHARS = set("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-^")
_ALLOWED_PERIODS = {"1mo", "3mo", "6mo", "1y", "2y"}


def _validate(ticker: str) -> str:
    t = ticker.upper().strip()
    if not t or len(t) > 10:
        raise HTTPException(status_code=400, detail="Invalid ticker symbol")
    if not all(c in VALID_TICKER_CHARS for c in t):
        raise HTTPException(status_code=400, detail="Invalid ticker symbol")
    return t


def _check_period(period: str) -> None:
    if period not in _ALLOWED_PERIODS:
        allowed = "1mo, 3mo, 6mo, 1y, 2y"
        raise HTTPException(status_code=400, detail=f"Invalid period. Allowed: {allowed}")


def _fetch_info(tk) -> dict:
    try:
        info = tk.info
    except Exception:
        raise HTTPException(status_code=502, detail="Market data unavailable")
    # yfinance 1.5.x returns a sparse stub dict for unknown tickers instead of raising
    if not info.get("quoteType") and not info.get("symbol"):
        raise HTTPException(status_code=404, detail="Ticker not found")
    return info


def _fetch_history(tk, t: str, period: str) -> list[dict]:
    try:
        df = tk.history(period=period)
    except Exception:
        raise HTTPException(status_code=502, detail="Market data unavailable")
    if df.empty:
        raise HTTPException(status_code=404, detail=f"No data found for {t}")
    # Drop incomplete rows (e.g. today's partial session) — NaN in OHLC breaks JSON serialisation.
    df = df.dropna(subset=["Open", "High", "Low", "Close"])
    return [
        {
            "date": str(idx.date()),
            "open": round(float(row["Open"]), 4),
            "high": round(float(row["High"]), 4),
            "low": round(float(row["Low"]), 4),
            "close": round(float(row["Close"]), 4),
            "volume": int(row["Volume"]) if not math.isnan(float(row["Volume"])) else 0,
        }
        for idx, row in df.iterrows()
    ]


def _build_info(t: str, info: dict) -> dict:
    def safe(key, default=None):
        v = info.get(key, default)
        return v if v is not None else default

    return {
        "ticker": t,
        "name": safe("longName") or safe("shortName") or t,
        "sector": safe("sector"),
        "industry": safe("industry"),
        "currency": safe("currency", "USD"),
        "currentPrice": safe("currentPrice") or safe("regularMarketPrice"),
        "previousClose": safe("previousClose"),
        "marketCap": safe("marketCap"),
        "trailingPE": safe("trailingPE"),
        "forwardPE": safe("forwardPE"),
        "eps": safe("trailingEps"),
        "week52High": safe("fiftyTwoWeekHigh"),
        "week52Low": safe("fiftyTwoWeekLow"),
        "avgVolume": safe("averageVolume"),
        "dividendYield": safe("dividendYield"),
        "beta": safe("beta"),
        "description": safe("longBusinessSummary"),
    }


def _build_analyst(t: str, info: dict) -> dict:
    def safe(key, default=None):
        v = info.get(key, default)
        return v if v is not None else default

    return {
        "ticker": t,
        "recommendationKey": safe("recommendationKey"),
        "recommendationMean": safe("recommendationMean"),
        "targetMeanPrice": safe("targetMeanPrice"),
        "targetHighPrice": safe("targetHighPrice"),
        "targetLowPrice": safe("targetLowPrice"),
        "numberOfAnalystOpinions": safe("numberOfAnalystOpinions"),
    }


def get_history(ticker: str, period: str = "6mo") -> list[dict]:
    t = _validate(ticker)
    _check_period(period)
    return _fetch_history(yf.Ticker(t), t, period)


def get_info(ticker: str) -> dict:
    t = _validate(ticker)
    info = _fetch_info(yf.Ticker(t))
    return _build_info(t, info)


def get_analyst(ticker: str) -> dict:
    t = _validate(ticker)
    info = _fetch_info(yf.Ticker(t))
    return _build_analyst(t, info)


def get_combined(ticker: str, period: str = "6mo") -> dict:
    """Single Ticker session — one network round-trip for history + info + analyst."""
    t = _validate(ticker)
    _check_period(period)
    tk = yf.Ticker(t)
    history = _fetch_history(tk, t, period)
    info = _fetch_info(tk)
    return {
        "history": history,
        "info": _build_info(t, info),
        "analyst": _build_analyst(t, info),
    }
