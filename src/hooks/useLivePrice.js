import { useRef, useCallback } from 'react'
import { usePoll } from './usePoll'
import { isMarketOpen } from '../utils/marketHours'
import { apiUrl } from '../utils/api'

const POLL_MS = 5_000

export function useLivePrice(ticker) {
  const firstRef = useRef(true)

  const fetchFn = useCallback(async (signal) => {
    const open = isMarketOpen()
    // First fetch always fires (to get last price); only skip re-polls when closed
    if (!open && !firstRef.current) return null
    firstRef.current = false

    const res = await fetch(apiUrl(`/api/stock/${encodeURIComponent(ticker)}/quote`), { signal })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.detail || `HTTP ${res.status}`)
    }
    const json = await res.json()
    return { ...json, isMarketOpen: open }
  }, [ticker])

  const { data, loading, error } = usePoll(fetchFn, POLL_MS, ticker)

  return {
    price:        data?.price ?? null,
    change:       data?.change ?? null,
    changePct:    data?.changePct ?? null,
    previousClose: data?.previousClose ?? null,
    isMarketOpen: data?.isMarketOpen ?? false,
    loading,
    error,
  }
}
