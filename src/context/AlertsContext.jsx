import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { obfuscatedGet, obfuscatedSet } from '../utils/secureStorage'
import { isMarketOpen } from '../utils/marketHours'
import { isHit, buildAlert } from '../utils/alerts'
import { fmtUSD } from '../utils/format'
import { apiUrl } from '../utils/api'
import AlertToasts from '../components/AlertToasts'

const AlertsContext = createContext(null)
const STORAGE_KEY = 'stock-alerts'
const POLL_MS = 15_000
const TOAST_MS = 12_000

export function AlertsProvider({ children }) {
  const [alerts, setAlerts] = useState([])
  const [toasts, setToasts] = useState([])
  const [ready, setReady] = useState(false)
  const alertsRef = useRef(alerts)
  alertsRef.current = alerts
  const firedRef = useRef(new Set())

  useEffect(() => {
    obfuscatedGet(STORAGE_KEY, []).then((v) => {
      setAlerts(Array.isArray(v) ? v : [])
      setReady(true)
    })
  }, [])

  const persist = useCallback((next) => {
    obfuscatedSet(STORAGE_KEY, next)
    return next
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const add = useCallback((ticker, rawTarget, currentPrice) => {
    const result = buildAlert(ticker, rawTarget, currentPrice, alertsRef.current)
    if (result.error) return result
    setAlerts((prev) => persist([...prev, result.alert]))
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
    return result
  }, [persist])

  const remove = useCallback((id) => {
    setAlerts((prev) => persist(prev.filter((a) => a.id !== id)))
  }, [persist])

  const clearTriggered = useCallback(() => {
    setAlerts((prev) => persist(prev.filter((a) => !a.triggeredAt)))
  }, [persist])

  const activeKey = [...new Set(alerts.filter((a) => !a.triggeredAt).map((a) => a.ticker))]
    .sort()
    .join(',')

  useEffect(() => {
    if (!ready || !activeKey) return
    const tickers = activeKey.split(',')
    const controller = new AbortController()
    const { signal } = controller

    const fire = (hits, prices) => {
      const now = new Date().toISOString()
      const hitIds = new Set(hits.map((a) => a.id))
      setAlerts((prev) =>
        persist(
          prev.map((a) =>
            hitIds.has(a.id) ? { ...a, triggeredAt: now, hitPrice: prices[a.ticker] } : a,
          ),
        ),
      )
      for (const a of hits) {
        const title = `${a.ticker} ${a.direction === 'above' ? 'rose above' : 'fell below'} ${fmtUSD(a.target)}`
        const body = `Now trading at ${fmtUSD(prices[a.ticker])}`
        setToasts((prev) => [...prev, { id: a.id, title, body }])
        setTimeout(() => dismissToast(a.id), TOAST_MS)
        if ('Notification' in window && Notification.permission === 'granted') {
          try { new Notification(title, { body }) } catch { /* in-app toast still shown */ }
        }
      }
    }

    const check = async () => {
      if (!isMarketOpen()) return
      const results = await Promise.all(
        tickers.map((t) =>
          fetch(apiUrl(`/api/stock/${encodeURIComponent(t)}/quote`), { signal })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ),
      )
      if (signal.aborted) return
      const prices = {}
      tickers.forEach((t, i) => {
        if (results[i]?.price != null) prices[t] = results[i].price
      })
      const hits = alertsRef.current.filter(
        (a) => !firedRef.current.has(a.id) && isHit(a, prices[a.ticker]),
      )
      if (!hits.length) return
      hits.forEach((a) => firedRef.current.add(a.id))
      fire(hits, prices)
    }

    check()
    const id = setInterval(check, POLL_MS)
    return () => {
      controller.abort()
      clearInterval(id)
    }
  }, [ready, activeKey, persist, dismissToast])

  return (
    <AlertsContext.Provider value={{ alerts, add, remove, clearTriggered, ready }}>
      {children}
      <AlertToasts toasts={toasts} onDismiss={dismissToast} />
    </AlertsContext.Provider>
  )
}

export function useAlerts() {
  return useContext(AlertsContext)
}
