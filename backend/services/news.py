from datetime import datetime, timezone

import yfinance as yf
from fastapi import HTTPException
from services.market import _validate


def _iso(epoch) -> str:
    try:
        return datetime.fromtimestamp(int(epoch), tz=timezone.utc).isoformat()
    except (TypeError, ValueError, OSError):
        return ""


def get_news(ticker: str, limit: int = 10) -> list[dict]:
    t = _validate(ticker)
    # Ticker.news is broken upstream (Yahoo 404s yfinance's ncp request); Search.news still works.
    try:
        raw = yf.Search(t, news_count=limit, max_results=1).news or []
    except Exception:
        raise HTTPException(status_code=502, detail="News data unavailable")

    results = []
    for item in raw:
        url = item.get("link") or ""
        title = item.get("title") or ""
        if not title or not url.startswith(("http://", "https://")):
            continue
        results.append({
            "title": title,
            "publisher": item.get("publisher") or "",
            "url": url,
            "publishedAt": _iso(item.get("providerPublishTime")),
        })

    return results[:limit]
