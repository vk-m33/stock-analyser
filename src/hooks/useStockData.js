import { useState, useEffect, useCallback, useRef } from 'react'
import { apiUrl } from '../utils/api'

const POLL_MS = 60_000

export function useStockData(ticker, period = '6mo') {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const isFirstFetch = useRef(true)

  const fetch_ = useCallback(async (signal, silent = false) => {
    if (!ticker) {
      setLoading(false)
      setData(null)
      setError(null)
      return
    }
    if (!silent) setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        apiUrl(`/api/stock/${encodeURIComponent(ticker)}?period=${period}`),
        { signal },
      )
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }
      setData(await res.json())
    } catch (e) {
      if (e.name === 'AbortError') return
      setError(e.message)
      if (!silent) setData(null)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [ticker, period])

  useEffect(() => {
    isFirstFetch.current = true
    const controller = new AbortController()

    const run = () => {
      const silent = !isFirstFetch.current
      isFirstFetch.current = false
      fetch_(controller.signal, silent)
    }

    run()
    const id = setInterval(run, POLL_MS)
    return () => {
      controller.abort()
      clearInterval(id)
    }
  }, [fetch_])

  return { data, loading, error, refetch: () => fetch_(new AbortController().signal) }
}
