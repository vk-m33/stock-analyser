import { useState } from 'react'
import { useAlerts } from '../context/AlertsContext'
import { fmtUSD } from '../utils/format'

export default function AlertsPanel({ ticker, price }) {
  const { alerts, add, remove, clearTriggered } = useAlerts()
  const [target, setTarget] = useState('')
  const [error, setError] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    const result = add(ticker, target, price)
    if (result.error) {
      setError(result.error)
    } else {
      setError(null)
      setTarget('')
    }
  }

  const hasTriggered = alerts.some((a) => a.triggeredAt)

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between px-2 mb-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Alerts</p>
        {hasTriggered && (
          <button onClick={clearTriggered} className="text-[10px] text-gray-500 hover:text-white">
            clear hit
          </button>
        )}
      </div>

      {ticker && (
        <form onSubmit={submit} className="px-2 mb-2">
          <div className="flex gap-1">
            <input
              value={target}
              onChange={(e) => { setTarget(e.target.value); setError(null) }}
              inputMode="decimal"
              placeholder={`${ticker} price`}
              aria-label={`Alert price for ${ticker}`}
              className="min-w-0 flex-1 bg-gray-900 border border-gray-700 rounded-lg px-2 py-1 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm leading-none"
              title="Add price alert"
            >
              +
            </button>
          </div>
          {error && <p className="text-[11px] text-red-400 mt-1">{error}</p>}
        </form>
      )}

      {alerts.length === 0 ? (
        <p className="text-xs text-gray-600 px-2">Get notified when a price is reached.</p>
      ) : (
        <ul className="space-y-1">
          {alerts.map((a) => (
            <li
              key={a.id}
              className={`group flex items-center justify-between px-2 py-1 rounded-lg text-xs ${
                a.triggeredAt ? 'text-emerald-400 bg-emerald-400/5' : 'text-gray-300'
              }`}
            >
              <span className="font-mono truncate">
                {a.ticker} {a.direction === 'above' ? '≥' : '≤'} {fmtUSD(a.target)}
                {a.triggeredAt && ' ✓'}
              </span>
              <button
                onClick={() => remove(a.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 text-base leading-none"
                title="Remove alert"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
