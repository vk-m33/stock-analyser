export function isMarketOpen() {
  const now = new Date()
  const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
  const day = et.getDay()
  const h = et.getHours()
  const m = et.getMinutes()
  return day >= 1 && day <= 5 &&
    (h > 9 || (h === 9 && m >= 30)) &&
    h < 16
}
