import { usePoll } from './usePoll'
import { isMarketOpen } from '../utils/marketHours'

const POLL_MS = 5_000

async function fetchQuote(ticker, signal) {
  const open = isMarketOpen()
  // Outside market hours, skip network call on re-polls (first fetch still runs for last price)
  if (!open) return null

  const res = await fetch(`/api/stock/${encodeURIComponent(ticker)}/quote`, { signal })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  const json = await res.json()
  return { ...json, isMarketOpen: open }
}

export function useLivePrice(ticker) {
  const { data, loading, error } = usePoll(
    (signal) => fetchQuote(ticker, signal),
    POLL_MS,
    ticker,
  )

  return {
    price: data?.price ?? null,
    change: data?.change ?? null,
    changePct: data?.changePct ?? null,
    isMarketOpen: data?.isMarketOpen ?? false,
    loading,
    error,
  }
}
