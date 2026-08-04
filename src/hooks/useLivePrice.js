import { useState, useEffect, useRef } from 'react'
import { isMarketOpen } from '../utils/marketHours'

const POLL_MS = 5_000

export function useLivePrice(ticker) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const isFirst = useRef(true)

  useEffect(() => {
    if (!ticker) {
      setData(null)
      setError(null)
      return
    }

    isFirst.current = true
    let cancelled = false

    const fetch_ = async () => {
      const open = isMarketOpen()
      if (!open && !isFirst.current) return

      if (isFirst.current) setLoading(true)
      try {
        const res = await fetch(`/api/stock/${encodeURIComponent(ticker)}/quote`)
        if (cancelled) return
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.detail || `HTTP ${res.status}`)
        }
        const json = await res.json()
        setData({ ...json, isMarketOpen: open })
        setError(null)
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled && isFirst.current) {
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

  return {
    price: data?.price ?? null,
    change: data?.change ?? null,
    changePct: data?.changePct ?? null,
    isMarketOpen: data?.isMarketOpen ?? false,
    loading,
    error,
  }
}
