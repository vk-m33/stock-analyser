import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { WatchlistProvider } from './context/WatchlistContext.jsx'
import Dashboard from './pages/Dashboard.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.VITE_ROUTER_BASENAME || '/'}>
      <ThemeProvider>
        <WatchlistProvider>
          <Routes>
            <Route path="/*" element={<Dashboard />} />
          </Routes>
        </WatchlistProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
