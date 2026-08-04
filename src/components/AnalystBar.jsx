export default function AnalystBar({ analyst }) {
  if (!analyst) return null

  // ETFs and some small-caps have no analyst coverage
  const mean = analyst.recommendationMean
  const hasData = mean != null || analyst.targetMeanPrice != null || (analyst.numberOfAnalystOpinions ?? 0) > 0

  if (!hasData) {
    return (
      <div className="bg-gray-900 rounded-2xl border border-gray-800 px-5 py-4">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Analyst Consensus</p>
        </div>
        <p className="text-sm text-gray-600">No analyst coverage available for this security.</p>
      </div>
    )
  }

  // Yahoo Finance: 1 = Strong Buy, 2 = Buy, 3 = Hold, 4 = Sell, 5 = Strong Sell
  const pct = mean != null ? ((5 - mean) / 4) * 100 : null

  const label =
    mean == null ? '—' :
    mean < 1.5 ? 'Strong Buy' :
    mean < 2.5 ? 'Buy' :
    mean < 3.5 ? 'Hold' :
    mean < 4.5 ? 'Sell' : 'Strong Sell'

  const color =
    mean == null ? 'bg-gray-600' :
    mean < 2.5 ? 'bg-emerald-500' :
    mean < 3.5 ? 'bg-amber-500' : 'bg-red-500'

  const textColor =
    mean == null ? 'text-gray-400' :
    mean < 2.5 ? 'text-emerald-400' :
    mean < 3.5 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Analyst Consensus</p>
        <span className="text-xs text-gray-500">{analyst.numberOfAnalystOpinions ?? 0} analysts</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500 w-20 text-right shrink-0">Strong Sell</span>
        <div className="flex-1 bg-gray-800 rounded-full h-2.5 overflow-hidden">
          {pct !== null && (
            <div
              className={`h-full rounded-full transition-all duration-500 ${color}`}
              style={{ width: `${pct}%` }}
            />
          )}
        </div>
        <span className="text-xs text-gray-500 w-16 shrink-0">Strong Buy</span>
      </div>

      <div className="flex items-center justify-between mt-3">
        <span className={`text-sm font-bold ${textColor}`}>{label}</span>
        <div className="text-right">
          <span className="text-xs text-gray-500">Target: </span>
          <span className="text-sm font-semibold text-white">
            {analyst.targetMeanPrice
              ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(analyst.targetMeanPrice)
              : '—'}
          </span>
          {analyst.targetLowPrice && analyst.targetHighPrice && (
            <p className="text-xs text-gray-500">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(analyst.targetLowPrice)}
              {' – '}
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(analyst.targetHighPrice)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
