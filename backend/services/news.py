import yfinance as yf
from fastapi import HTTPException
from services.market import _validate


def get_news(ticker: str, limit: int = 10) -> list[dict]:
    t = _validate(ticker)
    try:
        raw = yf.Ticker(t).news or []
    except Exception:
        raise HTTPException(status_code=502, detail="News data unavailable")

    results = []
    for item in raw[:limit]:
        content = item.get("content") or {}
        provider = content.get("provider") or {}
        canonical = content.get("canonicalUrl") or {}
        results.append({
            "title": content.get("title") or item.get("title", ""),
            "publisher": provider.get("displayName") or item.get("publisher", ""),
            "url": canonical.get("url") or item.get("link", ""),
            "publishedAt": content.get("pubDate") or item.get("providerPublishTime", ""),
            "summary": content.get("summary") or "",
        })

    return results
