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
        raise HTTPException(
            status_code=400,
            detail=f"Invalid period. Allowed: {', '.join(sorted(_ALLOWED_PERIODS))}",
        )


def _safe(info: dict, key: str, default=None):
    """Return info[key] if present and not None, else default."""
    v = info.get(key, default)
    return v if v is not None else default


def _fetch_info(tk) -> dict:
    try:
        info = tk.info
    except Exception:
        raise HTTPException(status_code=502, detail="Market data unavailable")
    # yfinance 1.5.x returns a sparse stub for unknown tickers instead of raising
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
    # Drop rows with NaN OHLC — partial sessions break JSON serialisation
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
    s = lambda k, d=None: _safe(info, k, d)  # noqa: E731
    return {
        "ticker": t,
        "name": s("longName") or s("shortName") or t,
        "sector": s("sector"),
        "industry": s("industry"),
        "currency": s("currency", "USD"),
        "currentPrice": s("currentPrice") or s("regularMarketPrice"),
        "previousClose": s("previousClose"),
        "marketCap": s("marketCap"),
        "trailingPE": s("trailingPE"),
        "forwardPE": s("forwardPE"),
        "eps": s("trailingEps"),
        "week52High": s("fiftyTwoWeekHigh"),
        "week52Low": s("fiftyTwoWeekLow"),
        "avgVolume": s("averageVolume"),
        "dividendYield": s("dividendYield"),
        "beta": s("beta"),
        "description": s("longBusinessSummary"),
    }


def _build_analyst(t: str, info: dict) -> dict:
    s = lambda k, d=None: _safe(info, k, d)  # noqa: E731
    return {
        "ticker": t,
        "recommendationKey": s("recommendationKey"),
        "recommendationMean": s("recommendationMean"),
        "targetMeanPrice": s("targetMeanPrice"),
        "targetHighPrice": s("targetHighPrice"),
        "targetLowPrice": s("targetLowPrice"),
        "numberOfAnalystOpinions": s("numberOfAnalystOpinions"),
    }


def get_last_session_candles(ticker: str) -> list[dict]:
    """1-minute candles (with volume) for the most recent regular trading session."""
    t = _validate(ticker)
    try:
        df = yf.Ticker(t).history(period="5d", interval="1m")
    except Exception:
        raise HTTPException(status_code=502, detail="Market data unavailable")
    df = df.dropna(subset=["Open", "High", "Low", "Close"])
    if df.empty:
        return []
    session = df.index[-1].date()
    df = df[[ts.date() == session for ts in df.index]]
    return [
        {
            "time": ts.strftime("%H:%M"),
            "date": str(session),
            "open": round(float(row["Open"]), 4),
            "high": round(float(row["High"]), 4),
            "low": round(float(row["Low"]), 4),
            "close": round(float(row["Close"]), 4),
            "volume": int(row["Volume"]) if not math.isnan(float(row["Volume"])) else 0,
        }
        for ts, row in df.iterrows()
    ]


def get_history(ticker: str, period: str = "6mo") -> list[dict]:
    t = _validate(ticker)
    _check_period(period)
    return _fetch_history(yf.Ticker(t), t, period)


def get_info(ticker: str) -> dict:
    t = _validate(ticker)
    return _build_info(t, _fetch_info(yf.Ticker(t)))


def get_analyst(ticker: str) -> dict:
    t = _validate(ticker)
    return _build_analyst(t, _fetch_info(yf.Ticker(t)))


def get_combined(ticker: str, period: str = "6mo") -> dict:
    """Single Ticker session — one network round-trip for history + info + analyst."""
    t = _validate(ticker)
    _check_period(period)
    tk = yf.Ticker(t)
    info = _fetch_info(tk)
    return {
        "history": _fetch_history(tk, t, period),
        "info": _build_info(t, info),
        "analyst": _build_analyst(t, info),
    }
