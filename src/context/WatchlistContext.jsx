import { createContext, useContext, useState, useCallback } from 'react'

const WatchlistContext = createContext(null)

const STORAGE_KEY = 'stock-watchlist'

function loadWatchlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']
  } catch {
    return ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']
  }
}

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(loadWatchlist)

  const save = (next) => {
    setWatchlist(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const add = useCallback((ticker) => {
    const t = ticker.toUpperCase().trim()
    setWatchlist((prev) => {
      if (prev.includes(t)) return prev
      const next = [...prev, t]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const remove = useCallback((ticker) => {
    setWatchlist((prev) => {
      const next = prev.filter((t) => t !== ticker)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const reorder = useCallback((newOrder) => {
    save(newOrder)
  }, [])

  return (
    <WatchlistContext.Provider value={{ watchlist, add, remove, reorder }}>
      {children}
    </WatchlistContext.Provider>
  )
}

export function useWatchlist() {
  return useContext(WatchlistContext)
}
