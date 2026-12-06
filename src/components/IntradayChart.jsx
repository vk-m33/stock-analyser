import {
  ComposedChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { useIntraday } from '../hooks/useIntraday'
import { fmtUSD, fmtVolume } from '../utils/format'
import { AXIS_TICK, AXIS_PROPS } from './ChartPanel'

// Factory: closes over the price domain so the shape can map prices → pixels.
// background.y / background.height give the chart area bounds at render time.
const makeCandleShape = (domainMin, domainMax) => {
  return function CandleShape({ x, width, payload, background }) {
    if (!payload || !background) return null

    const chartTop = background.y
    const chartH   = background.height
    const toY = (v) => {
      if (domainMax === domainMin) return chartTop + chartH / 2
      return chartTop + chartH - ((v - domainMin) / (domainMax - domainMin)) * chartH
    }

    const { open, high, low, close } = payload
    const isUp = close >= open

    const bodyFill   = isUp ? '#10b981' : '#ef4444'
    const wickColor  = isUp ? '#10b981' : '#ef4444'
    const bodyStroke = isUp ? '#059669' : '#dc2626'

    const bodyTop = toY(Math.max(open, close))
    const bodyBot = toY(Math.min(open, close))
    const bodyH   = Math.max(2, bodyBot - bodyTop)
    const bodyW   = Math.max(6, width * 0.8)
    const bodyX   = x + (width - bodyW) / 2
    const cx      = x + width / 2

    return (
      <g>
        <line x1={cx} x2={cx} y1={toY(high)} y2={bodyTop}        stroke={wickColor} strokeWidth={1.5} />
        <line x1={cx} x2={cx} y1={bodyTop + bodyH} y2={toY(low)} stroke={wickColor} strokeWidth={1.5} />
        <rect
          x={bodyX} y={bodyTop}
          width={bodyW} height={bodyH}
          fill={bodyFill} fillOpacity={0.92}
          stroke={bodyStroke} strokeWidth={1}
          rx={1}
        />
      </g>
    )
  }
}

function CandleTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  const isUp = d.close >= d.open
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 shadow-xl text-xs space-y-0.5">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-white">O: {fmtUSD(d.open)}</p>
      <p className={isUp ? 'text-emerald-400' : 'text-red-400'}>C: {fmtUSD(d.close)}</p>
      <p className="text-gray-300">H: {fmtUSD(d.high)}</p>
      <p className="text-gray-300">L: {fmtUSD(d.low)}</p>
      <p className="text-gray-500">Vol: {fmtVolume(d.volume)}</p>
    </div>
  )
}

function LiveBadge({ isOpen }) {
  return isOpen ? (
    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
      LIVE
    </span>
  ) : (
    <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-700/40 px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-gray-500 inline-block" />
      CLOSED
    </span>
  )
}

export default function IntradayChart({ ticker, info, live }) {
  const { candles, loading, error } = useIntraday(ticker)

  const prices = candles.flatMap((c) => [c.high, c.low]).filter((v) => v != null && isFinite(v))
  const minPrice = prices.length ? prices.reduce((a, b) => Math.min(a, b), prices[0]) : 0
  const maxPrice = prices.length ? prices.reduce((a, b) => Math.max(a, b), prices[0]) : 100
  const padding  = (maxPrice - minPrice) * 0.08 || 1
  const domainMin = minPrice - padding
  const domainMax = maxPrice + padding

  const labelStep   = Math.max(1, Math.floor(candles.length / 6))
  const tickFormatter = (val, idx) => (idx % labelStep === 0 ? val : '')

  const displayPrice = live.price ?? info?.currentPrice ?? null
  const { change, changePct } = live
  const isPositive = change === null || change >= 0

  const CandleShape = makeCandleShape(domainMin, domainMax)

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">
              {info?.name ?? info?.ticker ?? '—'}
              <span className="ml-2 text-sm font-mono text-gray-400">{info?.ticker}</span>
            </h2>
            <LiveBadge isOpen={live.isMarketOpen} />
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold text-white">{fmtUSD(displayPrice)}</span>
            {changePct !== null && (
              <span className={`text-sm font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{change?.toFixed(2)} ({isPositive ? '+' : ''}{changePct?.toFixed(2)}%)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{info?.sector} · {info?.industry}</p>
        </div>
        <p className="text-xs text-gray-600 self-end">
          1-min candles · {candles[0]?.date ?? 'today'}
        </p>
      </div>

      {loading ? (
        <div className="h-[360px] animate-pulse bg-gray-800/50 rounded-xl" />
      ) : error ? (
        <div className="h-[360px] flex items-center justify-center text-red-400 text-sm">{error}</div>
      ) : candles.length === 0 ? (
        <div className="h-[360px] flex flex-col items-center justify-center gap-2 text-gray-500 text-sm">
          <span className="text-3xl">🔔</span>
          No intraday data available for this ticker.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={360}>
          <ComposedChart data={candles} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis dataKey="time" tickFormatter={tickFormatter} tick={AXIS_TICK} {...AXIS_PROPS} />
            <YAxis yAxisId="price" domain={[domainMin, domainMax]} tick={AXIS_TICK} {...AXIS_PROPS} tickFormatter={(v) => `$${v.toFixed(0)}`} width={55} />
            <YAxis yAxisId="vol" orientation="right" tick={AXIS_TICK} {...AXIS_PROPS} tickFormatter={fmtVolume} width={45} />
            <Tooltip content={<CandleTooltip />} />
            <Bar yAxisId="vol" dataKey="volume" fill="#374151" radius={[2, 2, 0, 0]} opacity={0.5} />
            <Bar yAxisId="price" dataKey="close" shape={<CandleShape />} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
