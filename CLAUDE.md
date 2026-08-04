# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## External documentation

**This is the stock-analyser project.** At the start of every session, before taking
any action, read the project summary at:

```
C:\Users\VladimeriKobakhidze\Desktop\Claude\stock-analyser-docs\PROJECT.md
```

That file contains the full architecture, sprint history, all API endpoints, known
quirks, and a map of every other doc. It is the single source of truth for project
context — always read it first.

Other docs in the same folder:

```
C:\Users\VladimeriKobakhidze\Desktop\Claude\stock-analyser-docs\
  PROJECT.md          ← READ THIS FIRST every session
  PIPELINE.md         ← agent pipeline runner config
  agents/             ← Claude agent persona definitions
  bugs/               ← BUG-001 through BUG-015 reports
  docs/               ← requirements and test cases
```

## Commands

### Frontend (run from `stock-analyser/`)
```bash
npm install          # first-time setup
npm run dev          # Vite dev server at http://localhost:5173
npm run build        # production build to dist/
npm run lint         # Oxlint
npm run tauri:dev    # Tauri desktop dev (Vite + Rust, backend must be started separately)
npm run tauri:build  # release desktop build
```

### Backend (run from `stock-analyser/backend/`)
```bash
pip install -r requirements.txt   # first-time setup (no API keys needed)
uvicorn main:app --reload         # API at http://localhost:8000
```

Health check: `GET http://localhost:8000/health`

No test suite. Lint (`oxlint`) is the only automated check.

## Architecture

Two processes, one Tauri window. No external API keys required — all market data comes from yfinance (Yahoo Finance).

| Layer | Tech | Location |
|---|---|---|
| Desktop shell | Tauri v2 (Rust) | `src-tauri/` |
| Frontend | React 19 + Vite 8 + Tailwind v4 | `src/` |
| Backend | Python FastAPI + uvicorn | `backend/` |

In production, the Python backend is compiled to a single EXE with PyInstaller and registered as a **Tauri sidecar** — Tauri spawns it on launch and kills it on exit. In development, start the backend manually.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/stock/{ticker}` | Price history + info + analyst data (combined) |
| GET | `/api/stock/{ticker}/history?period=6mo` | OHLCV history only |
| GET | `/api/stock/{ticker}/info` | Fundamentals (P/E, market cap, etc.) |
| GET | `/api/stock/{ticker}/analyst` | Analyst consensus + price targets |
| GET | `/api/news/{ticker}` | Recent news headlines |

## Key Files

| File | Purpose |
|---|---|
| `backend/services/market.py` | yfinance wrapper; `_validate()` sanitises all tickers before use |
| `backend/services/news.py` | yfinance news feed adapter |
| `src/hooks/useStockData.js` | Fetches combined stock data; all components read from here |
| `src/context/WatchlistContext.jsx` | Watchlist state; persisted to `localStorage` |
| `src/context/ThemeContext.jsx` | Dark/light theme; persisted to `localStorage` |
| `src/pages/Dashboard.jsx` | Root layout — sidebar + chart panel + metrics |

## Data Flow

```
User selects ticker
  → useStockData(ticker, period) → GET /api/stock/{ticker}
       → yfinance: history + info + analyst data
  → ChartPanel, AnalystBar, MetricsGrid render from hook data
```

## Security Notes

- **Ticker validation**: `_validate()` in `backend/services/market.py` enforces an allowlist of characters and a max length. Always call it before passing input to yfinance.
- **No API keys**: the backend requires no credentials. The `.env.example` is a placeholder only.
- **CORS**: restricted to `http://localhost:5173` and `tauri://localhost`. Do not open to `*`.

## Commit Style

Do **not** add `Co-Authored-By:` trailers to commits in this repo.
