import { useIntraday } from '../hooks/useIntraday'
import { useLivePrice } from '../hooks/useLivePrice'
import {
  ComposedChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

function fmt(n) {
  if (n == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: 2,
  }).format(n)
}

function fmtVolume(n) {
  if (n == null) return ''
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`
  return String(n)
}

const CandleShape = (props) => {
  const { x, y: _y, width, height: _h, payload, background } = props
  if (!payload || !background) return null

  const { open, high, low, close } = payload
  const chartH = background.height
  const chartY = background.y

  // Use the yAxis scale from the chart context via the injected props
  const yScale = props.yAxis?.scale
  if (!yScale) return null

  const toY = (v) => yScale(v)
  const isUp = close >= open

  const color = isUp ? '#10b981' : '#ef4444'
  const wickColor = isUp ? '#10b981' : '#ef4444'

  const bodyTop = toY(Math.max(open, close))
  const bodyBot = toY(Math.min(open, close))
  const bodyH = Math.max(1, bodyBot - bodyTop)

  const highY = toY(high)
  const lowY = toY(low)

  const cx = x + width / 2
  const candleW = Math.max(2, width - 2)

  return (
    <g>
      <line x1={cx} x2={cx} y1={highY} y2={lowY} stroke={wickColor} strokeWidth={1} />
      <rect
        x={x + 1}
        y={bodyTop}
        width={candleW}
        height={bodyH}
        fill={color}
        fillOpacity={0.9}
      />
    </g>
  )
}

const CandleTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  const isUp = d.close >= d.open
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 shadow-xl text-xs space-y-0.5">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-white">O: {fmt(d.open)}</p>
      <p className={isUp ? 'text-emerald-400' : 'text-red-400'}>C: {fmt(d.close)}</p>
      <p className="text-gray-300">H: {fmt(d.high)}</p>
      <p className="text-gray-300">L: {fmt(d.low)}</p>
      <p className="text-gray-500">Vol: {fmtVolume(d.volume)}</p>
    </div>
  )
}

export default function IntradayChart({ ticker, info }) {
  const { candles, loading, error } = useIntraday(ticker)
  const live = useLivePrice(ticker)

  const prices = candles.flatMap((c) => [c.high, c.low]).filter((v) => v != null && isFinite(v))
  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 100
  const padding = (maxPrice - minPrice) * 0.08 || 1

  const labelStep = Math.max(1, Math.floor(candles.length / 6))
  const tickFormatter = (val, idx) => (idx % labelStep === 0 ? val : '')

  const displayPrice = live.price ?? info?.currentPrice ?? null
  const change = live.change ?? null
  const changePct = live.changePct ?? null
  const isPositive = change === null || change >= 0

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">
              {info?.name ?? info?.ticker ?? '—'}
              <span className="ml-2 text-sm font-mono text-gray-400">{info?.ticker}</span>
            </h2>
            {live.isMarketOpen ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                LIVE
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-700/40 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500 inline-block" />
                CLOSED
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold text-white">{fmt(displayPrice)}</span>
            {changePct !== null && (
              <span className={`text-sm font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{change?.toFixed(2)} ({isPositive ? '+' : ''}{changePct?.toFixed(2)}%)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{info?.sector} · {info?.industry}</p>
        </div>
        <p className="text-xs text-gray-600 self-end">1-min candles · today</p>
      </div>

      {/* Chart */}
      {loading ? (
        <div className="h-[360px] animate-pulse bg-gray-800/50 rounded-xl" />
      ) : error ? (
        <div className="h-[360px] flex items-center justify-center text-red-400 text-sm">
          {error}
        </div>
      ) : candles.length === 0 ? (
        <div className="h-[360px] flex flex-col items-center justify-center gap-2 text-gray-500 text-sm">
          <span className="text-3xl">🔔</span>
          Market is closed — no intraday data for today.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={360}>
          <ComposedChart data={candles} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis
              dataKey="time"
              tickFormatter={tickFormatter}
              tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="price"
              domain={[minPrice - padding, maxPrice + padding]}
              tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v.toFixed(0)}`}
              width={55}
            />
            <YAxis
              yAxisId="vol"
              orientation="right"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={fmtVolume}
              width={45}
            />
            <Tooltip content={<CandleTooltip />} />
            <Bar
              yAxisId="vol"
              dataKey="volume"
              fill="#374151"
              radius={[2, 2, 0, 0]}
              opacity={0.5}
            />
            <Bar
              yAxisId="price"
              dataKey="close"
              shape={<CandleShape />}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
