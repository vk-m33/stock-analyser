# Pipeline Configuration

This file is read by all three agents (BA, Developer, QA) at startup to self-configure for your project.

---

## Project

```
name: Stock Analyser
description: Desktop app (Tauri v2 + React + FastAPI) for tracking stock watchlists, viewing price charts, key metrics, and analyst consensus — powered by Yahoo Finance (no API keys required).
```

## Tech stack

```
languages: JavaScript (JSX), Python
frameworks: React 19, Vite 8, Tailwind CSS v4, FastAPI, yfinance, Tauri v2
test_command: (no automated test suite — QA tests manually via curl and browser)
build_command: npm run build
```

## Key source files

```
entry_files:
  - src/pages/Dashboard.jsx
  - src/hooks/useStockData.js
  - src/components/SearchBar.jsx
  - src/components/Watchlist.jsx
  - src/components/ChartPanel.jsx
  - src/components/AnalystBar.jsx
  - src/components/MetricsGrid.jsx
  - src/context/WatchlistContext.jsx
  - src/context/ThemeContext.jsx
  - backend/main.py
  - backend/routers/stock.py
  - backend/routers/news.py
  - backend/services/market.py
  - backend/services/news.py
```

## Roles / Personas

```
roles:
  - Retail investor (primary user — monitors a personal watchlist of stocks)
  - Developer (runs in Tauri desktop or browser dev mode)
```

## Feature areas

```
features:
  - Watchlist management (add, remove, reorder tickers; persisted to localStorage)
  - Ticker search (prefix-match suggestions, Enter to search any ticker)
  - Price chart (Recharts ComposedChart — close price area + volume bars, period selector 1M/3M/6M/1Y)
  - Key metrics panel (market cap, P/E, EPS, 52W range, beta, dividend yield)
  - Analyst consensus bar (buy/hold/sell rating + price target from Yahoo Finance)
  - News feed (GET /api/news/{ticker} — recent headlines)
  - Dark/light theme toggle (persisted to localStorage)
  - Backend API (FastAPI at localhost:8000 — /api/stock/{ticker}, /api/news/{ticker}, /health)
```

## Build notes

```
setup_frontend: cd stock-analyser && npm install
setup_backend:  cd stock-analyser/backend && pip install -r requirements.txt
dev_frontend:   npm run dev          # Vite at http://localhost:5173
dev_backend:    python -m uvicorn main:app --reload   # FastAPI at http://localhost:8000
build:          npm run build
notes:
  - Python 3.14 is installed. Use "python -m uvicorn" (not bare "uvicorn") as the binary is not on PATH.
  - No API keys required — all data from yfinance (Yahoo Finance).
  - Backend must be running before the frontend fetches any data.
  - CORS is restricted to localhost:5173 and tauri://localhost.
```
