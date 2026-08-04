import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { obfuscatedGet, obfuscatedSet } from '../utils/secureStorage'

const WatchlistContext = createContext(null)
const STORAGE_KEY = 'stock-watchlist'
const DEFAULTS = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(DEFAULTS)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    obfuscatedGet(STORAGE_KEY, DEFAULTS).then((v) => {
      setWatchlist(Array.isArray(v) ? v : DEFAULTS)
      setReady(true)
    })
  }, [])

  const add = useCallback((ticker) => {
    const t = ticker.toUpperCase().trim()
    setWatchlist((prev) => {
      if (prev.includes(t)) return prev
      const next = [...prev, t]
      obfuscatedSet(STORAGE_KEY, next)
      return next
    })
  }, [])

  const remove = useCallback((ticker) => {
    setWatchlist((prev) => {
      const next = prev.filter((t) => t !== ticker)
      obfuscatedSet(STORAGE_KEY, next)
      return next
    })
  }, [])

  const reorder = useCallback((newOrder) => {
    setWatchlist(newOrder)
    obfuscatedSet(STORAGE_KEY, newOrder)
  }, [])

  return (
    <WatchlistContext.Provider value={{ watchlist, add, remove, reorder, ready }}>
      {children}
    </WatchlistContext.Provider>
  )
}

export function useWatchlist() {
  return useContext(WatchlistContext)
}
