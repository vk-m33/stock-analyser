import { createContext, useContext, useState, useCallback } from 'react'

const PortfolioContext = createContext(null)
const STORAGE_KEY = 'stock-portfolio'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(positions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(positions))
}

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(load)

  const addPosition = useCallback((ticker, shares, entryPrice) => {
    const t = ticker.toUpperCase().trim()
    setPortfolio((prev) => {
      const existing = prev.find((p) => p.ticker === t)
      const next = existing
        ? prev.map((p) => p.ticker === t ? { ...p, shares: Number(shares), entryPrice: Number(entryPrice) } : p)
        : [...prev, { ticker: t, shares: Number(shares), entryPrice: Number(entryPrice) }]
      persist(next)
      return next
    })
  }, [])

  const removePosition = useCallback((ticker) => {
    setPortfolio((prev) => {
      const next = prev.filter((p) => p.ticker !== ticker)
      persist(next)
      return next
    })
  }, [])

  const updatePosition = useCallback((ticker, shares, entryPrice) => {
    setPortfolio((prev) => {
      const next = prev.map((p) =>
        p.ticker === ticker ? { ...p, shares: Number(shares), entryPrice: Number(entryPrice) } : p
      )
      persist(next)
      return next
    })
  }, [])

  return (
    <PortfolioContext.Provider value={{ portfolio, addPosition, removePosition, updatePosition }}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  return useContext(PortfolioContext)
}
