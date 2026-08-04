import { fmtUSD, fmtLarge, fmtFixed } from '../utils/format'

const REC_LABELS = {
  strong_buy: 'Strong Buy',
  buy: 'Buy',
  hold: 'Hold',
  sell: 'Sell',
  strong_sell: 'Strong Sell',
}

function Metric({ label, value }) {
  return (
    <div className="bg-gray-800/60 rounded-xl px-4 py-3 border border-gray-700/50">
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-white truncate">{value}</p>
    </div>
  )
}

export default function MetricsGrid({ info, analyst }) {
  if (!info) return null

  const recKey = analyst?.recommendationKey
  const recLabel = recKey ? (REC_LABELS[recKey] ?? recKey) : '—'
  const recColor =
    recKey === 'buy' || recKey === 'strong_buy' ? 'text-emerald-400' :
    recKey === 'sell' || recKey === 'strong_sell' ? 'text-red-400' :
    'text-amber-400'

  const hasAnalyst = analyst && (analyst.recommendationMean != null || analyst.targetMeanPrice != null)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
      <Metric label="Market Cap" value={fmtLarge(info.marketCap)} />
      <Metric label="Trailing P/E" value={fmtFixed(info.trailingPE, '', 'x')} />
      <Metric label="Forward P/E" value={fmtFixed(info.forwardPE, '', 'x')} />
      <Metric label="EPS (TTM)" value={fmtUSD(info.eps)} />
      <Metric label="52W High" value={fmtUSD(info.week52High)} />
      <Metric label="52W Low" value={fmtUSD(info.week52Low)} />
      <Metric label="Beta" value={fmtFixed(info.beta)} />
      <Metric label="Div. Yield" value={info.dividendYield != null ? `${Number(info.dividendYield).toFixed(2)}%` : 'N/A'} />
      {hasAnalyst && (
        <>
          <Metric label="Analyst Rating" value={<span className={recColor}>{recLabel}</span>} />
          <Metric label="Price Target" value={fmtUSD(analyst.targetMeanPrice)} />
          <Metric label="Target High" value={fmtUSD(analyst.targetHighPrice)} />
          <Metric label="# Analysts" value={analyst.numberOfAnalystOpinions ?? '—'} />
        </>
      )}
    </div>
  )
}
