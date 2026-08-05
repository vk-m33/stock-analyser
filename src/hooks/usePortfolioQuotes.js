import { useState, useEffect } from 'react'
import { apiUrl } from '../utils/api'

const POLL_MS = 5_000

export function usePortfolioQuotes(tickers) {
  const [quotes, setQuotes] = useState(new Map())
  const tickersKey = tickers.join(',')

  useEffect(() => {
    if (!tickers.length) {
      setQuotes(new Map())
      return
    }

    const controller = new AbortController()
    const { signal } = controller

    const fetchAll = async () => {
      try {
        const results = await Promise.all(
          tickers.map((t) =>
            fetch(apiUrl(`/api/stock/${encodeURIComponent(t)}/quote`), { signal })
              .then((r) => r.ok ? r.json() : null)
              .catch((e) => (e.name === 'AbortError' ? null : null))
          )
        )
        if (signal.aborted) return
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
      controller.abort()
      clearInterval(id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickersKey])

  return quotes
}
