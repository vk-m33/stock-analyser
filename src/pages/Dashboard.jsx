import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useWatchlist } from '../context/WatchlistContext'
import { useStockData } from '../hooks/useStockData'
import { useLivePrice } from '../hooks/useLivePrice'
import SearchBar from '../components/SearchBar'
import Watchlist from '../components/Watchlist'
import ChartPanel from '../components/ChartPanel'
import MetricsGrid from '../components/MetricsGrid'
import AnalystBar from '../components/AnalystBar'
import IntradayChart from '../components/IntradayChart'

function LoadingCard({ height = 'h-64' }) {
  return (
    <div className={`bg-gray-900 rounded-2xl border border-gray-800 ${height} animate-pulse`} />
  )
}

function ErrorCard({ message }) {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 text-sm text-red-400">
      {message}
    </div>
  )
}

export default function Dashboard() {
  const { theme, toggleTheme } = useTheme()
  const { watchlist } = useWatchlist()
  const [ticker, setTicker] = useState(watchlist[0] ?? 'AAPL')
  const [period, setPeriod] = useState('6mo')
  const [tab, setTab] = useState('historical')

  // Keep ticker in sync with watchlist: reset when removed, clear when watchlist is empty
  useEffect(() => {
    if (watchlist.length === 0) {
      setTicker(null)
    } else if (!watchlist.includes(ticker)) {
      setTicker(watchlist[0])
    }
  }, [watchlist, ticker])

  const { data, loading, error } = useStockData(ticker, period)
  const live = useLivePrice(ticker)

  const info = data?.info ?? null
  const analyst = data?.analyst ?? null
  const history = data?.history ?? null

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-gray-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <svg className="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              <span className="text-base font-bold tracking-tight">Stock Analyser</span>
            </div>
            <Link
              to="/portfolio"
              className="text-sm text-gray-400 hover:text-indigo-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800 font-medium"
            >
              Portfolio
            </Link>
          </div>
          <SearchBar onSelect={setTicker} />
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-gray-700 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 pt-4">
        <div className="flex gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1 w-fit">
          {[{ id: 'historical', label: 'Historical' }, { id: 'live', label: 'Live Day' }].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-4 gap-5">
        {/* Watchlist sidebar */}
        <Watchlist selected={ticker} onSelect={setTicker} />

        {/* Main content */}
        <main className="flex-1 min-w-0 space-y-4">
          {!ticker && (
            <div className="h-[380px] flex items-center justify-center text-gray-500 text-sm">
              Add a ticker to your watchlist to get started.
            </div>
          )}

          {ticker && tab === 'historical' && (
            <>
              {loading && <LoadingCard height="h-[380px]" />}
              {error && <ErrorCard message={`Failed to load ${ticker}: ${error}`} />}
              {!loading && !error && (
                <>
                  <ChartPanel
                    history={history}
                    info={info}
                    period={period}
                    onPeriodChange={setPeriod}
                    livePrice={live.price}
                  />
                  <AnalystBar analyst={analyst} />
                  <MetricsGrid info={info} analyst={analyst} />
                </>
              )}
            </>
          )}

          {ticker && tab === 'live' && (
            <IntradayChart ticker={ticker} info={info} />
          )}
        </main>
      </div>
    </div>
  )
}
