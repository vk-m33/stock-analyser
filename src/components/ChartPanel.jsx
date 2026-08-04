import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { fmtUSD, fmtVolume } from '../utils/format'

const PERIODS = [
  { label: '1M', value: '1mo' },
  { label: '3M', value: '3mo' },
  { label: '6M', value: '6mo' },
  { label: '1Y', value: '1y' },
  { label: '2Y', value: '2y' },
]

// Shared axis style — keeps both chart components consistent
export const AXIS_TICK = { fill: '#6b7280', fontSize: 10 }
export const AXIS_PROPS = { axisLine: false, tickLine: false }

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const close = payload.find((p) => p.dataKey === 'close')?.value
  const volume = payload.find((p) => p.dataKey === 'volume')?.value
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 shadow-xl text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {close != null && <p className="text-white font-semibold">{fmtUSD(close)}</p>}
      {volume != null && <p className="text-gray-400">Vol: {fmtVolume(volume)}</p>}
    </div>
  )
}

export default function ChartPanel({ history, info, period, onPeriodChange, livePrice }) {
  const data = history ?? []

  const closes = data.map((d) => d.close).filter((v) => v != null && isFinite(v))
  const minPrice = closes.length ? closes.reduce((a, b) => Math.min(a, b), closes[0]) : 0
  const maxPrice = closes.length ? closes.reduce((a, b) => Math.max(a, b), closes[0]) : 100
  const padding = (maxPrice - minPrice) * 0.1 || 1

  const first = data[0]?.close ?? null
  const last = data[data.length - 1]?.close ?? null
  const change = first != null && last != null ? last - first : null
  const changePct = first != null && last != null && first !== 0 ? ((last - first) / first) * 100 : null
  const isPositive = change === null || change >= 0
  const accentColor = isPositive ? '#6366f1' : '#ef4444'

  const labelStep = Math.max(1, Math.floor(data.length / 6))
  const tickFormatter = (value, idx) =>
    idx % labelStep !== 0 ? '' : typeof value === 'string' ? value.slice(5) : ''

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">
            {info?.name ?? info?.ticker ?? '—'}
            <span className="ml-2 text-sm font-mono text-gray-400">{info?.ticker}</span>
          </h2>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold text-white">{fmtUSD(livePrice ?? info?.currentPrice)}</span>
            {changePct !== null && (
              <span className={`text-sm font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{change.toFixed(2)} ({isPositive ? '+' : ''}{changePct.toFixed(2)}%)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{info?.sector} · {info?.industry}</p>
        </div>

        <div className="flex gap-1">
          {PERIODS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => onPeriodChange(value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                period === value
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={accentColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis dataKey="date" tickFormatter={tickFormatter} tick={AXIS_TICK} {...AXIS_PROPS} />
            <YAxis yAxisId="price" domain={[minPrice - padding, maxPrice + padding]} tick={AXIS_TICK} {...AXIS_PROPS} tickFormatter={(v) => `$${v.toFixed(0)}`} width={55} />
            <YAxis yAxisId="vol" orientation="right" tick={AXIS_TICK} {...AXIS_PROPS} tickFormatter={fmtVolume} width={45} />
            {first && <ReferenceLine yAxisId="price" y={first} stroke="#374151" strokeDasharray="4 4" />}
            <Tooltip content={<CustomTooltip />} />
            <Bar yAxisId="vol" dataKey="volume" fill="#374151" radius={[2, 2, 0, 0]} opacity={0.6} />
            <Area yAxisId="price" type="monotone" dataKey="close" stroke={accentColor} strokeWidth={2} fill="url(#priceGrad)" dot={false} activeDot={{ r: 4, fill: accentColor }} />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[280px] flex items-center justify-center text-gray-600 text-sm">
          No chart data available
        </div>
      )}
    </div>
  )
}
