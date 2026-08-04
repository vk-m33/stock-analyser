import { useWatchlist } from '../context/WatchlistContext'

export default function Watchlist({ selected, onSelect }) {
  const { watchlist, remove } = useWatchlist()

  return (
    <aside className="w-44 shrink-0 flex flex-col gap-1">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest px-2 mb-1">Watchlist</p>
      {watchlist.length === 0 && (
        <p className="text-xs text-gray-600 px-2">
          Search for a ticker and click &ldquo;+ Watch&rdquo; to add it.
        </p>
      )}
      {watchlist.map((ticker) => (
        <div
          key={ticker}
          className={`group flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ${
            selected === ticker
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-800 hover:text-white'
          }`}
          onClick={() => onSelect(ticker)}
        >
          <span className="font-mono font-semibold text-sm">{ticker}</span>
          <button
            onClick={(e) => { e.stopPropagation(); remove(ticker) }}
            className={`opacity-0 group-hover:opacity-100 transition-opacity text-lg leading-none ${
              selected === ticker ? 'text-indigo-200 hover:text-white' : 'text-gray-500 hover:text-red-400'
            }`}
            title="Remove from watchlist"
          >
            ×
          </button>
        </div>
      ))}
    </aside>
  )
}
