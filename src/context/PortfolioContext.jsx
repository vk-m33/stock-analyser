import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { obfuscatedGet, obfuscatedSet } from '../utils/secureStorage'

const PortfolioContext = createContext(null)
const STORAGE_KEY = 'stock-portfolio'

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState([])

  useEffect(() => {
    obfuscatedGet(STORAGE_KEY, []).then((v) => {
      setPortfolio(Array.isArray(v) ? v : [])
    })
  }, [])

  const addPosition = useCallback((ticker, shares, entryPrice) => {
    const t = ticker.toUpperCase().trim()
    setPortfolio((prev) => {
      const existing = prev.find((p) => p.ticker === t)
      const next = existing
        ? prev.map((p) => p.ticker === t ? { ...p, shares: Number(shares), entryPrice: Number(entryPrice) } : p)
        : [...prev, { ticker: t, shares: Number(shares), entryPrice: Number(entryPrice) }]
      obfuscatedSet(STORAGE_KEY, next)
      return next
    })
  }, [])

  const removePosition = useCallback((ticker) => {
    setPortfolio((prev) => {
      const next = prev.filter((p) => p.ticker !== ticker)
      obfuscatedSet(STORAGE_KEY, next)
      return next
    })
  }, [])

  const updatePosition = useCallback((ticker, shares, entryPrice) => {
    setPortfolio((prev) => {
      const next = prev.map((p) =>
        p.ticker === ticker ? { ...p, shares: Number(shares), entryPrice: Number(entryPrice) } : p
      )
      obfuscatedSet(STORAGE_KEY, next)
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
