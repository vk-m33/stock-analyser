const _USD = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

/** $1,234.56 or — */
export const fmtUSD = (n) => (n == null ? '—' : _USD.format(n))

/** +$12.34 or -$12.34, or — */
export const fmtChange = (n) =>
  n == null ? '—' : `${n >= 0 ? '+' : ''}${_USD.format(n)}`

/** +1.23% or -1.23%, or — */
export const fmtPct = (n) =>
  n == null ? '—' : `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`

/** $1.23T / $4.56B / $7.89M or $123 */
export const fmtLarge = (n) => {
  if (n == null) return '—'
  const v = Number(n)
  if (!isFinite(v)) return '—'
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`
  return `$${v.toFixed(0)}`
}

/** 1.2B / 3.4M / 5.6K or raw string */
export const fmtVolume = (n) => {
  if (n == null) return ''
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`
  return String(n)
}

/** Fixed decimals with optional prefix/suffix, or — */
export const fmtFixed = (val, prefix = '', suffix = '', decimals = 2) => {
  if (val == null) return '—'
  const n = Number(val)
  if (!isFinite(n)) return '—'
  return `${prefix}${n.toFixed(decimals)}${suffix}`
}
