export const MAX_ALERTS = 50

/** True when `price` has reached the alert's target in its direction. */
export function isHit(alert, price) {
  if (alert.triggeredAt || price == null || !isFinite(price)) return false
  return alert.direction === 'above' ? price >= alert.target : price <= alert.target
}

/**
 * Validate a new alert against the current price. Returns { alert } or { error }.
 * Direction is inferred from where the target sits relative to the current price.
 */
export function buildAlert(ticker, rawTarget, currentPrice, existing) {
  const target = Math.round(Number(rawTarget) * 100) / 100
  if (!isFinite(target) || target <= 0) return { error: 'Enter a positive price' }
  if (currentPrice == null) return { error: 'Waiting for a live price' }
  if (target === currentPrice) return { error: 'Target equals the current price' }
  if (existing.length >= MAX_ALERTS) return { error: `Limit of ${MAX_ALERTS} alerts reached` }

  const direction = target > currentPrice ? 'above' : 'below'
  const dup = existing.some(
    (a) => !a.triggeredAt && a.ticker === ticker && a.direction === direction && a.target === target,
  )
  if (dup) return { error: 'Alert already exists' }

  return {
    alert: {
      id: crypto.randomUUID(),
      ticker,
      direction,
      target,
      createdAt: new Date().toISOString(),
      triggeredAt: null,
      hitPrice: null,
    },
  }
}
