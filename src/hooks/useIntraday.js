import { useState, useEffect, useRef } from 'react'

const POLL_MS = 60_000

export function useIntraday(ticker) {
  const [candles, setCandles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const isFirst = useRef(true)

  useEffect(() => {
    if (!ticker) {
      setCandles([])
      setLoading(false)
      setError(null)
      return
    }

    isFirst.current = true
    let cancelled = false

    const fetch_ = async () => {
      const silent = !isFirst.current
      if (!silent) setLoading(true)
      try {
        const res = await fetch(`/api/stock/${encodeURIComponent(ticker)}/intraday`)
        if (cancelled) return
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.detail || `HTTP ${res.status}`)
        }
        setCandles(await res.json())
        setError(null)
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled && !silent) {
          setLoading(false)
          isFirst.current = false
        }
      }
    }

    fetch_()
    const id = setInterval(fetch_, POLL_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [ticker])

  return { candles, loading, error }
}
