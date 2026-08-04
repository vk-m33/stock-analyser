import os
from datetime import datetime

import finnhub
import pytz
from fastapi import HTTPException

from services.market import _validate

_ET = pytz.timezone("America/New_York")
_SERVICE = "stock-analyser"
_KEY_NAME = "FINNHUB_API_KEY"


def _get_api_key() -> str:
    # 1. Try OS keychain (encrypted at rest)
    try:
        import keyring
        stored = keyring.get_password(_SERVICE, _KEY_NAME)
        if stored:
            return stored
    except Exception:
        pass
    # 2. Fall back to environment variable (loaded from .env by main.py)
    return os.getenv(_KEY_NAME, "")


def _client():
    key = _get_api_key()
    if not key:
        raise HTTPException(status_code=503, detail="Finnhub API key not configured")
    return finnhub.Client(api_key=key)


def get_quote(ticker: str) -> dict:
    t = _validate(ticker)
    try:
        q = _client().quote(t)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="Live quote unavailable")
    if not q or q.get("c") is None:
        raise HTTPException(status_code=404, detail="No quote data for ticker")
    try:
        return {
            "price":         q["c"],
            "change":        q.get("d"),
            "changePct":     q.get("dp"),
            "high":          q.get("h"),
            "low":           q.get("l"),
            "open":          q.get("o"),
            "previousClose": q.get("pc"),
            "timestamp":     q.get("t"),
        }
    except Exception:
        raise HTTPException(status_code=502, detail="Malformed quote response")


def get_intraday(ticker: str) -> list[dict]:
    t = _validate(ticker)
    now_et = datetime.now(_ET)

    # Outside Mon–Fri return empty — no intraday data
    if now_et.weekday() > 4:
        return []

    market_open = now_et.replace(hour=9, minute=30, second=0, microsecond=0)
    if now_et < market_open:
        return []

    from_ts = int(market_open.timestamp())
    to_ts = int(now_et.timestamp())

    try:
        data = _client().stock_candles(t, "1", from_ts, to_ts)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="Intraday data unavailable")

    if not data or data.get("s") == "no_data":
        return []

    try:
        candles = []
        for ts, o, h, l, c, v in zip(
            data["t"], data["o"], data["h"], data["l"], data["c"], data["v"]
        ):
            dt_et = datetime.fromtimestamp(ts, tz=_ET)
            candles.append({
                "time":   dt_et.strftime("%H:%M"),
                "open":   round(float(o), 4),
                "high":   round(float(h), 4),
                "low":    round(float(l), 4),
                "close":  round(float(c), 4),
                "volume": int(v),
            })
        return candles
    except (KeyError, TypeError):
        raise HTTPException(status_code=502, detail="Malformed intraday response")
