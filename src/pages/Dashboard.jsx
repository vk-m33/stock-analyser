import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useWatchlist } from '../context/WatchlistContext'
import { useStockData } from '../hooks/useStockData'
import { useLivePrice } from '../hooks/useLivePrice'
import SearchBar from '../components/SearchBar'
import Watchlist from '../components/Watchlist'
import ChartPanel from '../components/ChartPanel'
import MetricsGrid from '../components/MetricsGrid'
import AnalystBar from '../components/AnalystBar'
import IntradayChart from '../components/IntradayChart'
import NewsPanel from '../components/NewsPanel'
import AlertsPanel from '../components/AlertsPanel'
import { Navbar, LoadingCard, ErrorCard } from '../components/ui'

const TABS = [
  { id: 'historical', label: 'Historical' },
  { id: 'live', label: 'Live Day' },
]

export default function Dashboard() {
  const { watchlist } = useWatchlist()
  const [ticker, setTicker] = useState(watchlist[0] ?? 'AAPL')
  const [period, setPeriod] = useState('6mo')
  const [tab, setTab] = useState('historical')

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
      <Navbar
        left={
          <Link
            to="/app/portfolio"
            className="text-sm text-gray-400 hover:text-indigo-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800 font-medium"
          >
            Portfolio
          </Link>
        }
        center={<SearchBar onSelect={setTicker} />}
      />

      {/* Tab bar */}
      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 pt-4">
        <div className="flex gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1 w-fit">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === id ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-4 gap-5">
        <div className="w-44 shrink-0">
          <Watchlist selected={ticker} onSelect={setTicker} />
          <AlertsPanel ticker={ticker} price={live.loading ? null : live.price} />
        </div>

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
                  <ChartPanel history={history} info={info} period={period} onPeriodChange={setPeriod} livePrice={live.price} />
                  <AnalystBar analyst={analyst} />
                  <MetricsGrid info={info} analyst={analyst} />
                  <NewsPanel ticker={ticker} />
                </>
              )}
            </>
          )}

          {ticker && tab === 'live' && <IntradayChart ticker={ticker} info={info} live={live} />}
        </main>
      </div>
    </div>
  )
}
