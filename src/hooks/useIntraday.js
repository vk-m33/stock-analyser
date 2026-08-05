import { usePoll } from './usePoll'
import { apiUrl } from '../utils/api'

const POLL_MS = 60_000

async function fetchIntraday(ticker, signal) {
  const res = await fetch(apiUrl(`/api/stock/${encodeURIComponent(ticker)}/intraday`), { signal })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export function useIntraday(ticker) {
  const { data, loading, error } = usePoll(
    (signal) => fetchIntraday(ticker, signal),
    POLL_MS,
    ticker,
  )
  return { candles: data ?? [], loading, error }
}
