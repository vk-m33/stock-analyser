import { useState, useRef, useEffect } from 'react'
import { useWatchlist } from '../context/WatchlistContext'

const SUGGESTIONS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA', 'META', 'BRK.B',
  'JPM', 'V', 'JNJ', 'WMT', 'XOM', 'MA', 'UNH', 'HD', 'PG', 'BAC',
  'DIS', 'NFLX', 'AMD', 'INTC', 'CRM', 'ADBE', 'PYPL', 'UBER', 'COIN',
]

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const { add } = useWatchlist()
  const inputRef = useRef(null)

  const upper = query.toUpperCase().trim()
  const matched = query.length > 0
    ? SUGGESTIONS.filter((s) => s.startsWith(upper)).slice(0, 6)
    : []
  // Always show the typed query itself as the last option when it isn't already in the list
  const filtered = upper && !matched.includes(upper)
    ? [...matched, upper]
    : matched

  useEffect(() => {
    const handler = (e) => { if (!inputRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (ticker) => {
    setQuery('')
    setOpen(false)
    onSelect(ticker)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      handleSelect(query.trim().toUpperCase())
    }
  }

  const handleAddToWatchlist = (e, ticker) => {
    e.stopPropagation()
    add(ticker)
    handleSelect(ticker)
  }

  return (
    <div ref={inputRef} className="relative w-64">
      <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 focus-within:border-indigo-500 transition-colors">
        <svg className="w-4 h-4 text-gray-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          placeholder="Search ticker…"
          className="bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none w-full"
          autoComplete="off"
          spellCheck="false"
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false) }} className="text-gray-500 hover:text-white transition-colors">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      {open && filtered.length > 0 && (
        <ul className="absolute top-full mt-1 left-0 right-0 bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-xl z-50">
          {filtered.map((t) => (
            <li key={t} className="flex items-center justify-between px-3 py-2 hover:bg-gray-700 transition-colors">
              <button
                onClick={() => handleSelect(t)}
                className="flex-1 text-sm text-left text-white font-mono font-semibold"
              >
                {t}
              </button>
              <button
                onClick={(e) => handleAddToWatchlist(e, t)}
                className="text-xs text-indigo-400 hover:text-indigo-300 px-2 py-0.5 rounded-md hover:bg-indigo-500/10 transition-colors shrink-0"
                title="Add to watchlist"
              >
                + Watch
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
