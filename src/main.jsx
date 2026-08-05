import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { WatchlistProvider } from './context/WatchlistContext.jsx'
import { PortfolioProvider } from './context/PortfolioContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Landing from './pages/Landing.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.VITE_ROUTER_BASENAME || '/'}>
      <ThemeProvider>
        <WatchlistProvider>
          <PortfolioProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/app/portfolio" element={<Portfolio />} />
              <Route path="/app/*" element={<Dashboard />} />
            </Routes>
          </PortfolioProvider>
        </WatchlistProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
