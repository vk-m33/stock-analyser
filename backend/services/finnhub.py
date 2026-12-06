import os
from collections import defaultdict
from datetime import datetime

import finnhub
import pytz
from fastapi import HTTPException

from services.market import _validate, get_last_session_candles

_ET = pytz.timezone("America/New_York")
_SERVICE = "stock-analyser"
_KEY_NAME = "FINNHUB_API_KEY"

# In-memory candle store: ticker -> {date_str -> {minute_str -> {o,h,l,c,v}}}
_candle_store: dict[str, dict[str, dict[str, dict]]] = defaultdict(lambda: defaultdict(dict))


def record_quote(ticker: str, price: float, timestamp: datetime | None = None) -> None:
    """Fold a live quote into the in-memory 1-minute candle store."""
    now = timestamp or datetime.now(_ET)
    date_key = now.strftime("%Y-%m-%d")
    minute_key = now.strftime("%H:%M")

    bucket = _candle_store[ticker][date_key].get(minute_key)
    if bucket is None:
        _candle_store[ticker][date_key][minute_key] = {
            "time": minute_key,
            "open": price, "high": price, "low": price, "close": price, "volume": 0,
        }
    else:
        bucket["high"] = max(bucket["high"], price)
        bucket["low"] = min(bucket["low"], price)
        bucket["close"] = price


def get_candles_for_today(ticker: str) -> list[dict]:
    """Return today's aggregated 1-minute candles sorted by time."""
    now = datetime.now(_ET)
    date_key = now.strftime("%Y-%m-%d")
    day_data = _candle_store.get(ticker, {}).get(date_key, {})
    return sorted(day_data.values(), key=lambda c: c["time"])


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
        result = {
            "price":         q["c"],
            "change":        q.get("d"),
            "changePct":     q.get("dp"),
            "high":          q.get("h"),
            "low":           q.get("l"),
            "open":          q.get("o"),
            "previousClose": q.get("pc"),
            "timestamp":     q.get("t"),
        }
        # Feed the price into the intraday candle aggregator
        now_et = datetime.now(_ET)
        if now_et.weekday() <= 4:
            market_open = now_et.replace(hour=9, minute=30, second=0, microsecond=0)
            market_close = now_et.replace(hour=16, minute=0, second=0, microsecond=0)
            if market_open <= now_et < market_close:
                record_quote(t, q["c"], now_et)
        return result
    except Exception:
        raise HTTPException(status_code=502, detail="Malformed quote response")


def get_intraday(ticker: str) -> list[dict]:
    t = _validate(ticker)
    now_et = datetime.now(_ET)

    # yfinance gives real volume and survives backend restarts; after hours it
    # returns the last completed session instead of an empty chart.
    try:
        candles = get_last_session_candles(t)
    except HTTPException:
        candles = []
    if candles:
        today = now_et.strftime("%Y-%m-%d")
        if candles[-1]["date"] == today:
            last = candles[-1]["time"]
            candles += [
                {**c, "date": today}
                for c in get_candles_for_today(t)
                if last < c["time"] < "16:00"
            ]
        return candles

    return _live_candles(t, now_et)


def _live_candles(t: str, now_et: datetime) -> list[dict]:
    # Outside Mon–Fri return empty — no intraday data
    if now_et.weekday() > 4:
        return []

    market_open = now_et.replace(hour=9, minute=30, second=0, microsecond=0)
    if now_et < market_open:
        return []

    # Seed the store on first request so the chart isn't empty before the first quote poll
    date_key = now_et.strftime("%Y-%m-%d")
    if not _candle_store.get(t, {}).get(date_key):
        try:
            q = _client().quote(t)
            if q and q.get("c"):
                record_quote(t, q["c"], now_et)
        except Exception:
            pass

    return get_candles_for_today(t)
