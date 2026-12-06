import { usePoll } from '../hooks/usePoll'
import { apiUrl } from '../utils/api'

const POLL_MS = 5 * 60_000

async function fetchNews(ticker, signal) {
  const res = await fetch(apiUrl(`/api/news/${encodeURIComponent(ticker)}?limit=10`), { signal })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

function timeAgo(iso) {
  const ms = Date.now() - new Date(iso).getTime()
  if (!iso || !isFinite(ms) || ms < 0) return ''
  const mins = Math.floor(ms / 60_000)
  if (mins < 60) return `${Math.max(mins, 1)}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function NewsPanel({ ticker }) {
  const { data, loading, error } = usePoll((signal) => fetchNews(ticker, signal), POLL_MS, ticker)

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 px-5 py-4">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
        Latest News · {ticker}
      </p>

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-10 bg-gray-800/50 rounded-lg" />)}
        </div>
      ) : error ? (
        <p className="text-sm text-gray-600">News unavailable right now.</p>
      ) : !data?.length ? (
        <p className="text-sm text-gray-600">No recent news for this security.</p>
      ) : (
        <ul className="divide-y divide-gray-800">
          {data.map((n) => (
            <li key={n.url}>
              <a
                href={n.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block py-2.5 group"
              >
                <p className="text-sm text-gray-200 group-hover:text-indigo-400 transition-colors">
                  {n.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {[n.publisher, timeAgo(n.publishedAt)].filter(Boolean).join(' · ')}
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
