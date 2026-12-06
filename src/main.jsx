import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { WatchlistProvider } from './context/WatchlistContext.jsx'
import { PortfolioProvider } from './context/PortfolioContext.jsx'
import { AlertsProvider } from './context/AlertsContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Landing from './pages/Landing.jsx'

function AppRoutes() {
  return (
    <ThemeProvider>
      <WatchlistProvider>
        <PortfolioProvider>
          <AlertsProvider>
            <Routes>
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/*" element={<Dashboard />} />
            </Routes>
          </AlertsProvider>
        </PortfolioProvider>
      </WatchlistProvider>
    </ThemeProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={__ROUTER_BASENAME__}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app/*" element={<AppRoutes />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
