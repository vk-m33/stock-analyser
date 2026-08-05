import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePortfolio } from '../context/PortfolioContext'
import { usePortfolioQuotes } from '../hooks/usePortfolioQuotes'
import { Navbar } from '../components/ui'
import { fmtUSD, fmtChange, fmtPct } from '../utils/format'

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
      {[
        { label: 'Ticker', value: ticker, onChange: setTicker, placeholder: 'AAPL', className: 'w-28 uppercase' },
        { label: 'Shares', value: shares, onChange: setShares, placeholder: '10', type: 'number', className: 'w-28' },
        { label: 'Entry Price ($)', value: entry, onChange: setEntry, placeholder: '150.00', type: 'number', className: 'w-32' },
      ].map(({ label, value, onChange, placeholder, type = 'text', className = '' }) => (
        <div key={label} className="flex flex-col gap-1">
          <label className="text-xs text-gray-500">{label}</label>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            type={type}
            min={type === 'number' ? '0' : undefined}
            step={type === 'number' ? 'any' : undefined}
            className={`bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 ${className}`}
            spellCheck={false}
          />
        </div>
      ))}
      <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors">
        Add Position
      </button>
      {error && <p className="text-xs text-red-400 w-full">{error}</p>}
    </form>
  )
}

function SummaryCard({ label, value, sub, color = 'text-white' }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl px-4 py-3">
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className={`text-lg font-bold ${color}`}>{value}</p>
      {sub && <p className={`text-xs ${color} opacity-75`}>{sub}</p>}
    </div>
  )
}

export default function Portfolio() {
  const { portfolio, addPosition, removePosition } = usePortfolio()
  const tickers = portfolio.map((p) => p.ticker)
  const quotes = usePortfolioQuotes(tickers)

  const rows = portfolio.map((pos) => {
    const q = quotes.get(pos.ticker)
    const currentPrice = q?.price ?? null
    const previousClose = q?.previousClose ?? null
    const invested = pos.shares * pos.entryPrice
    const currentValue = currentPrice != null ? pos.shares * currentPrice : null
    const pnl = currentValue != null ? currentValue - invested : null
    const pnlPct = pnl != null ? (pnl / invested) * 100 : null
    const dayChange = currentPrice != null && previousClose != null
      ? pos.shares * (currentPrice - previousClose)
      : null
    return { ...pos, currentPrice, currentValue, invested, pnl, pnlPct, dayChange }
  })

  const totalInvested = rows.reduce((s, r) => s + r.invested, 0)
  const allLoaded = rows.every((r) => r.currentValue != null)
  const totalValue = allLoaded ? rows.reduce((s, r) => s + r.currentValue, 0) : null
  const totalPnl = totalValue != null ? totalValue - totalInvested : null
  const totalPnlPct = totalPnl != null ? (totalPnl / totalInvested) * 100 : null
  const totalDayChange = rows.every((r) => r.dayChange != null)
    ? rows.reduce((s, r) => s + r.dayChange, 0)
    : null

  const pnlColor = (v) => v == null ? 'text-white' : v >= 0 ? 'text-emerald-400' : 'text-red-400'

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <Navbar
        left={
          <>
            <span className="text-gray-700">|</span>
            <span className="text-sm font-semibold text-indigo-400">Portfolio</span>
          </>
        }
        center={
          <Link to="/app" className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800">
            ← Dashboard
          </Link>
        }
      />

      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6 space-y-5">

        {portfolio.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <SummaryCard label="Invested" value={fmtUSD(totalInvested)} />
            <SummaryCard label="Current Value" value={totalValue != null ? fmtUSD(totalValue) : '—'} />
            <SummaryCard label="Total P&L" value={fmtChange(totalPnl)} sub={totalPnlPct != null ? fmtPct(totalPnlPct) : null} color={pnlColor(totalPnl)} />
            <SummaryCard label="Day's Gain" value={fmtChange(totalDayChange)} color={pnlColor(totalDayChange)} />
            <SummaryCard label="Positions" value={portfolio.length} />
          </div>
        )}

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
                    {['Ticker', 'Shares', 'Entry Price', 'Current Price', 'Current Value', 'Total P&L', "Day's Change", ''].map((h) => (
                      <th key={h} className={`px-4 py-3 ${h === 'Ticker' ? 'text-left' : 'text-right'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {rows.map((row) => (
                    <tr key={row.ticker} className="hover:bg-gray-800/40 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-white">{row.ticker}</td>
                      <td className="px-4 py-3 text-right text-gray-300">{row.shares}</td>
                      <td className="px-4 py-3 text-right text-gray-300">{fmtUSD(row.entryPrice)}</td>
                      <td className="px-4 py-3 text-right text-white font-semibold">
                        {row.currentPrice != null ? fmtUSD(row.currentPrice) : <span className="text-gray-600 text-xs">loading…</span>}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-300">
                        {row.currentValue != null ? fmtUSD(row.currentValue) : <span className="text-gray-600 text-xs">loading…</span>}
                      </td>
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

        <AddPositionForm onAdd={addPosition} />
      </div>
    </div>
  )
}
