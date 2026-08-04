import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { usePortfolio } from '../context/PortfolioContext'
import { usePortfolioQuotes } from '../hooks/usePortfolioQuotes'

const fmtUSD = (n) =>
  n == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

const fmtPct = (n) =>
  n == null ? '—' : `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`

const fmtChange = (n) =>
  n == null ? '—' : `${n >= 0 ? '+' : ''}${fmtUSD(n)}`

function PnlCell({ value, pct }) {
  const color = value == null ? 'text-gray-500' : value >= 0 ? 'text-emerald-400' : 'text-red-400'
  return (
    <td className={`px-4 py-3 text-right font-semibold ${color}`}>
      <div>{fmtChange(value)}</div>
      {pct != null && <div className="text-xs font-normal opacity-75">{fmtPct(pct)}</div>}
    </td>
  )
}

function AddPositionForm({ onAdd }) {
  const [ticker, setTicker] = useState('')
  const [shares, setShares] = useState('')
  const [entry, setEntry] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const t = ticker.trim().toUpperCase()
    const s = parseFloat(shares)
    const ep = parseFloat(entry)
    if (!t) return setError('Ticker is required')
    if (isNaN(s) || s <= 0) return setError('Shares must be a positive number')
    if (isNaN(ep) || ep <= 0) return setError('Entry price must be a positive number')
    setError('')
    onAdd(t, s, ep)
    setTicker('')
    setShares('')
    setEntry('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 bg-gray-900 border border-gray-800 rounded-2xl px-5 py-4">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Ticker</label>
        <input
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          placeholder="AAPL"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-28 focus:outline-none focus:border-indigo-500 uppercase"
          spellCheck={false}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Shares</label>
        <input
          value={shares}
          onChange={(e) => setShares(e.target.value)}
          placeholder="10"
          type="number"
          min="0"
          step="any"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-28 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Entry Price ($)</label>
        <input
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder="150.00"
          type="number"
          min="0"
          step="any"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-32 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <button
        type="submit"
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        Add Position
      </button>
      {error && <p className="text-xs text-red-400 w-full">{error}</p>}
    </form>
  )
}

export default function Portfolio() {
  const { theme, toggleTheme } = useTheme()
  const { portfolio, addPosition, removePosition } = usePortfolio()
  const tickers = portfolio.map((p) => p.ticker)
  const quotes = usePortfolioQuotes(tickers)

  // Compute per-position metrics
  const rows = portfolio.map((pos) => {
    const q = quotes.get(pos.ticker)
    const currentPrice = q?.price ?? null
    const previousClose = q?.previousClose ?? null
    const currentValue = currentPrice != null ? pos.shares * currentPrice : null
    const invested = pos.shares * pos.entryPrice
    const pnl = currentValue != null ? currentValue - invested : null
    const pnlPct = pnl != null ? (pnl / invested) * 100 : null
    const dayChange = currentPrice != null && previousClose != null
      ? pos.shares * (currentPrice - previousClose)
      : null
    return { ...pos, currentPrice, previousClose, currentValue, invested, pnl, pnlPct, dayChange }
  })

  // Totals
  const totalInvested = rows.reduce((s, r) => s + r.invested, 0)
  const totalValue = rows.every((r) => r.currentValue != null)
    ? rows.reduce((s, r) => s + (r.currentValue ?? 0), 0)
    : null
  const totalPnl = totalValue != null ? totalValue - totalInvested : null
  const totalPnlPct = totalPnl != null ? (totalPnl / totalInvested) * 100 : null
  const totalDayChange = rows.every((r) => r.dayChange != null)
    ? rows.reduce((s, r) => s + (r.dayChange ?? 0), 0)
    : null

  const summaryColor = (v) => v == null ? 'text-white' : v >= 0 ? 'text-emerald-400' : 'text-red-400'

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur border-b border-gray-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
              <svg className="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              <span className="text-base font-bold tracking-tight">Stock Analyser</span>
            </Link>
            <span className="text-gray-700">|</span>
            <span className="text-sm font-semibold text-indigo-400">Portfolio</span>
          </div>
          <Link
            to="/"
            className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800"
          >
            ← Dashboard
          </Link>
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

      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6 space-y-5">

        {/* Summary bar */}
        {portfolio.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Invested', value: fmtUSD(totalInvested), color: 'text-white' },
              { label: 'Current Value', value: totalValue != null ? fmtUSD(totalValue) : '—', color: 'text-white' },
              { label: 'Total P&L', value: totalPnl != null ? `${fmtChange(totalPnl)}` : '—', sub: totalPnlPct != null ? fmtPct(totalPnlPct) : null, color: summaryColor(totalPnl) },
              { label: "Day's Gain", value: totalDayChange != null ? fmtChange(totalDayChange) : '—', color: summaryColor(totalDayChange) },
              { label: 'Positions', value: portfolio.length, color: 'text-white' },
            ].map(({ label, value, sub, color }) => (
              <div key={label} className="bg-gray-900 border border-gray-800 rounded-2xl px-4 py-3">
                <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                <p className={`text-lg font-bold ${color}`}>{value}</p>
                {sub && <p className={`text-xs ${color} opacity-75`}>{sub}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Positions table */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Positions</h2>
          </div>

          {portfolio.length === 0 ? (
            <div className="px-5 py-12 text-center text-gray-600 text-sm">
              No positions yet — add your first position below.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-gray-800">
                    <th className="px-4 py-3 text-left">Ticker</th>
                    <th className="px-4 py-3 text-right">Shares</th>
                    <th className="px-4 py-3 text-right">Entry Price</th>
                    <th className="px-4 py-3 text-right">Current Price</th>
                    <th className="px-4 py-3 text-right">Current Value</th>
                    <th className="px-4 py-3 text-right">Total P&L</th>
                    <th className="px-4 py-3 text-right">Day's Change</th>
                    <th className="px-4 py-3 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {rows.map((row) => (
                    <tr key={row.ticker} className="hover:bg-gray-800/40 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white">{row.ticker}</td>
                      <td className="px-4 py-3 text-right text-gray-300">{row.shares}</td>
                      <td className="px-4 py-3 text-right text-gray-300">{fmtUSD(row.entryPrice)}</td>
                      <td className="px-4 py-3 text-right text-white font-semibold">
                        {row.currentPrice != null ? fmtUSD(row.currentPrice) : (
                          <span className="text-gray-600 text-xs">loading…</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-300">{fmtUSD(row.currentValue)}</td>
                      <PnlCell value={row.pnl} pct={row.pnlPct} />
                      <PnlCell value={row.dayChange} pct={null} />
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => removePosition(row.ticker)}
                          className="text-gray-600 hover:text-red-400 transition-colors text-xs px-2 py-1 rounded hover:bg-red-400/10"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                {/* Totals row */}
                {rows.length > 1 && (
                  <tfoot>
                    <tr className="border-t-2 border-gray-700 bg-gray-800/30 font-semibold">
                      <td className="px-4 py-3 text-gray-400 text-xs uppercase tracking-wider" colSpan={4}>Total</td>
                      <td className="px-4 py-3 text-right text-white">{fmtUSD(totalValue)}</td>
                      <PnlCell value={totalPnl} pct={totalPnlPct} />
                      <PnlCell value={totalDayChange} pct={null} />
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </div>

        {/* Add position form */}
        <AddPositionForm onAdd={addPosition} />
      </div>
    </div>
  )
}
