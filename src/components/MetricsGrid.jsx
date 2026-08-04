function fmt(val, prefix = '', suffix = '', decimals = 2) {
  if (val == null) return '—'
  const n = Number(val)
  if (!isFinite(n)) return '—'
  return `${prefix}${n.toFixed(decimals)}${suffix}`
}

function fmtLarge(val) {
  if (val == null) return '—'
  const n = Number(val)
  if (!isFinite(n)) return '—'
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`
  return `$${n.toFixed(0)}`
}

function fmtCurrency(val) {
  if (val == null) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val)
}

function Metric({ label, value }) {
  return (
    <div className="bg-gray-800/60 rounded-xl px-4 py-3 border border-gray-700/50">
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-white truncate">{value}</p>
    </div>
  )
}

const REC_LABELS = {
  strong_buy: 'Strong Buy',
  buy: 'Buy',
  hold: 'Hold',
  sell: 'Sell',
  strong_sell: 'Strong Sell',
}

export default function MetricsGrid({ info, analyst }) {
  if (!info) return null

  const recKey = analyst?.recommendationKey
  const recLabel = recKey ? (REC_LABELS[recKey] ?? recKey) : '—'
  const recColor =
    recKey === 'buy' || recKey === 'strong_buy' ? 'text-emerald-400' :
    recKey === 'sell' || recKey === 'strong_sell' ? 'text-red-400' :
    'text-amber-400'

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
      <Metric label="Market Cap" value={fmtLarge(info.marketCap)} />
      <Metric label="Trailing P/E" value={fmt(info.trailingPE, '', 'x')} />
      <Metric label="Forward P/E" value={fmt(info.forwardPE, '', 'x')} />
      <Metric label="EPS (TTM)" value={fmtCurrency(info.eps)} />
      <Metric label="52W High" value={fmtCurrency(info.week52High)} />
      <Metric label="52W Low" value={fmtCurrency(info.week52Low)} />
      <Metric label="Beta" value={fmt(info.beta)} />
      <Metric label="Div. Yield" value={info.dividendYield != null ? `${Number(info.dividendYield).toFixed(2)}%` : 'N/A'} />
      {analyst && (analyst.recommendationMean != null || analyst.targetMeanPrice != null) && (
        <>
          <Metric label="Analyst Rating" value={
            <span className={recColor}>{recLabel}</span>
          } />
          <Metric label="Price Target" value={fmtCurrency(analyst.targetMeanPrice)} />
          <Metric label="Target High" value={fmtCurrency(analyst.targetHighPrice)} />
          <Metric label="# Analysts" value={analyst.numberOfAnalystOpinions ?? '—'} />
        </>
      )}
    </div>
  )
}
