import { useState, useEffect, useRef } from 'react'

const POLL_MS = 5_000

export function usePortfolioQuotes(tickers) {
  const [quotes, setQuotes] = useState(new Map())
  const tickersKey = tickers.join(',')

  useEffect(() => {
    if (!tickers.length) {
      setQuotes(new Map())
      return
    }

    let cancelled = false

    const fetchAll = async () => {
      try {
        const results = await Promise.all(
          tickers.map((t) =>
            fetch(`/api/stock/${encodeURIComponent(t)}/quote`)
              .then((r) => r.ok ? r.json() : null)
              .catch(() => null)
          )
        )
        if (cancelled) return
        const map = new Map()
        tickers.forEach((t, i) => {
          if (results[i]) map.set(t, results[i])
        })
        setQuotes(map)
      } catch {
        // silently keep stale data
      }
    }

    fetchAll()
    const id = setInterval(fetchAll, POLL_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickersKey])

  return quotes
}
