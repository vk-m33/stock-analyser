# Test Cases — Stock Analyser

**Version:** 1.0  
**Date:** 2026-08-04  
**Coverage:** Happy paths, boundary/edge cases, invalid inputs, cross-feature interactions  
**Backend base URL:** `http://localhost:8000`  
**Frontend URL:** `http://localhost:5173` (dev) or Tauri desktop window (prod)

> **Convention**  
> Priority: **P1** = must pass before release | **P2** = important | **P3** = nice to have  
> curl commands assume the backend is running and the Accept header defaults to application/json.

---

## Feature: Watchlist Management

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-001 | Watchlist | Default watchlist on first launch | No `stock-watchlist` key in localStorage | 1. Clear localStorage. 2. Load the application. 3. Inspect the sidebar. | Sidebar shows exactly 5 tickers in order: AAPL, MSFT, GOOGL, TSLA, NVDA. | P1 |
| TC-002 | Watchlist | First ticker auto-selected on load | No `stock-watchlist` key in localStorage | 1. Clear localStorage. 2. Load the application. | The AAPL row is highlighted in indigo and chart panel shows AAPL data. | P1 |
| TC-003 | Watchlist | Add ticker via "+ Watch" | App loaded; "COIN" not in watchlist | 1. Type "CO" in search bar. 2. Click "+ Watch" next to "COIN". | "COIN" appears at the bottom of the sidebar. Chart panel updates to COIN. Search field is cleared. | P1 |
| TC-004 | Watchlist | Add duplicate ticker is no-op | "AAPL" already in watchlist (position 0) | 1. Type "AAPL" in search bar. 2. Click "+ Watch". | Watchlist still contains exactly one "AAPL" at position 0. Order unchanged. | P1 |
| TC-005 | Watchlist | Remove non-active ticker | Watchlist = [AAPL, MSFT, GOOGL]; active = AAPL | 1. Hover over "MSFT" row. 2. Click "×" remove button. | "MSFT" disappears from sidebar. Active ticker remains AAPL. AAPL data still displayed. | P1 |
| TC-006 | Watchlist | Remove active ticker auto-selects next | Watchlist = [AAPL, MSFT]; active = AAPL | 1. Hover over "AAPL" row. 2. Click "×". | "AAPL" removed. "MSFT" becomes active (highlighted). Chart panel and metrics refresh with MSFT data. | P1 |
| TC-007 | Watchlist | Remove last ticker | Watchlist = [AAPL]; active = AAPL | 1. Hover over "AAPL". 2. Click "×". | Sidebar shows the empty-state message "Search for a ticker and click "+ Watch" to add it." Active ticker state unchanged (still AAPL). | P2 |
| TC-008 | Watchlist | Watchlist persists across reload | User has added "COIN" to watchlist | 1. Add COIN to watchlist. 2. Hard-reload the page (Ctrl+Shift+R). 3. Inspect sidebar. | "COIN" is present in the sidebar after reload. | P1 |
| TC-009 | Watchlist | Corrupted localStorage falls back to defaults | `stock-watchlist` = `"[invalid"` in localStorage | 1. Set localStorage key to invalid JSON. 2. Load app. | App loads with default watchlist [AAPL, MSFT, GOOGL, TSLA, NVDA]. No JS error in console. | P1 |
| TC-010 | Watchlist | Remove button isolated from row click | Watchlist = [AAPL, MSFT]; active = AAPL | 1. Hover over MSFT. 2. Click "×". | Only MSFT is removed. Active ticker does not switch to MSFT before removal. | P2 |

---

## Feature: Ticker Search

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-011 | Search | Prefix match shows suggestions | App loaded | 1. Click search bar. 2. Type "A". | Dropdown shows up to 6 tickers starting with "A" (e.g. AAPL, ADBE, AMZN, AMD). All begin with "A". | P1 |
| TC-012 | Search | Case-insensitive prefix match | App loaded | 1. Type "nvd" (lowercase). | Dropdown shows "NVDA". | P1 |
| TC-013 | Search | No suggestions for non-matching prefix | App loaded | 1. Type "ZZZ". | Dropdown does not appear (or is empty). | P2 |
| TC-014 | Search | Max 6 suggestions shown | App loaded | 1. Type a single letter that matches many tickers (e.g. "M"). | At most 6 suggestions are shown in the dropdown, even if more match. | P2 |
| TC-015 | Search | Click suggestion navigates without watchlist add | App loaded | 1. Type "AMD". 2. Click "AMD" in suggestions (not the "+ Watch" button). | Chart panel updates to AMD. Search field clears. "AMD" is NOT added to watchlist sidebar. | P1 |
| TC-016 | Search | Enter key accepts arbitrary ticker | App loaded | 1. Type "BRKB". 2. Press Enter. | Chart panel updates to BRKB. Search field clears. BRKB is NOT automatically added to watchlist. | P1 |
| TC-017 | Search | Enter with whitespace-only query does nothing | App loaded | 1. Type "   " (spaces). 2. Press Enter. | Nothing happens. No navigation. No API call triggered. | P2 |
| TC-018 | Search | Clear button resets field | App loaded | 1. Type "AAPL". 2. Click the "×" clear button. | Search field is empty. Dropdown closes. | P1 |
| TC-019 | Search | Dropdown closes on outside click | App loaded; dropdown is open | 1. Type "A" to open dropdown. 2. Click anywhere outside the search bar. | Dropdown closes. | P2 |
| TC-020 | Search | "+ Watch" adds and navigates | "AMD" not in watchlist; App loaded | 1. Type "AM". 2. Click "+ Watch" next to "AMD". | "AMD" added to watchlist. Chart panel shows AMD data. Search field cleared. | P1 |

---

## Feature: Price Chart

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-021 | Chart | Default 6M period on load | Fresh app load | 1. Load the app. 2. Inspect period buttons. | The "6M" button is highlighted. Chart shows ~126 trading days. | P1 |
| TC-022 | Chart | Switch to 1M period | App showing AAPL, period 6M | 1. Click "1M". | "1M" button highlighted. Loading skeleton appears. On load, chart shows ~22 trading days. | P1 |
| TC-023 | Chart | Switch to 3M period | App showing AAPL | 1. Click "3M". | Chart shows ~63 trading days. "3M" button highlighted. | P1 |
| TC-024 | Chart | Switch to 1Y period | App showing AAPL | 1. Click "1Y". | Chart shows ~252 trading days. "1Y" button highlighted. | P1 |
| TC-025 | Chart | Positive period return — emerald styling | AAPL last close > first close of period | 1. Load AAPL. | Area fill and line are indigo. Change display shows "+X.XX (+Y.YY%)" in emerald. | P1 |
| TC-026 | Chart | Negative period return — red styling | A ticker whose last close < first close of period | 1. Load a declining stock. | Area fill and line are red. Change display shows "−X.XX (−Y.YY%)" in red. | P1 |
| TC-027 | Chart | Reference line at period-open price | Any ticker | 1. Load any ticker. 2. Observe chart. | A dashed horizontal line appears at the closing price of the first data point. | P2 |
| TC-028 | Chart | Tooltip on hover | Chart loaded with data | 1. Hover mouse over chart area. | Tooltip shows date, formatted closing price (e.g. "$182.63"), and volume (e.g. "Vol: 54.3M"). | P2 |
| TC-029 | Chart | Volume bars on right Y-axis | Chart loaded | 1. Observe chart. | Grey semi-transparent bars are visible along the bottom of the chart area. Right Y-axis shows volume labels formatted with K/M/B suffix. | P2 |
| TC-030 | Chart | Loading skeleton during fetch | Ticker selected, fetch in progress | 1. Click a ticker. 2. Observe before data returns. | An animated grey pulsing block replaces the chart area and panels below. | P1 |
| TC-031 | Chart | Error card on bad ticker | App loaded | 1. Type "ZZZZZZZ" and press Enter. | Red error card displays text containing "ZZZZZZZ" and the error detail from the API. Chart, metrics, and analyst bar are hidden. | P1 |
| TC-032 | Chart | Empty history fallback | API returns empty history array (mock or known delisted ticker) | 1. Navigate to a ticker with no history data. | Chart area shows "No chart data available" message. No JS error. | P2 |

---

## Feature: Key Metrics Panel

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-033 | Metrics | Eight core metrics displayed | API returns full info object | 1. Load any S&P 500 ticker (e.g. AAPL). | Metrics grid shows tiles: Market Cap, Trailing P/E, Forward P/E, EPS (TTM), 52W High, 52W Low, Beta, Div. Yield. | P1 |
| TC-034 | Metrics | Analyst metrics shown when data present | API returns analyst object | 1. Load AAPL. | Grid additionally shows: Analyst Rating, Price Target, Target High, # Analysts. Total 12 tiles. | P1 |
| TC-035 | Metrics | Null metric shows dash | API returns `null` for `trailingPE` | 1. Load ticker with null P/E. | "Trailing P/E" tile shows "—". | P1 |
| TC-036 | Metrics | No dividend shows N/A | API returns `null` for `dividendYield` | 1. Load a growth stock (e.g. GOOGL). | "Div. Yield" tile shows "N/A". | P1 |
| TC-037 | Metrics | Dividend shown as percentage | API returns `dividendYield = 0.0055` | 1. Load a dividend-paying stock. | "Div. Yield" tile shows "0.55%". | P1 |
| TC-038 | Metrics | Market cap T abbreviation | `marketCap = 3e12` | 1. Load a mega-cap stock. | "Market Cap" tile shows "$3.00T". | P1 |
| TC-039 | Metrics | Market cap B abbreviation | `marketCap = 25e9` | 1. Load a large-cap stock. | "Market Cap" tile shows "$25.00B". | P2 |
| TC-040 | Metrics | Analyst rating colour: buy | `recommendationKey = "buy"` | 1. Load a stock rated "buy". | "Analyst Rating" text is emerald-coloured. | P2 |
| TC-041 | Metrics | Analyst rating colour: sell | `recommendationKey = "sell"` | 1. Load a stock rated "sell". | "Analyst Rating" text is red-coloured. | P2 |
| TC-042 | Metrics | Metrics grid hidden when info is null | API returns null info | 1. Trigger error state (bad ticker). | MetricsGrid renders nothing (no empty tiles). | P2 |

---

## Feature: Analyst Consensus Bar

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-043 | Analyst | Strong Buy — full emerald bar | `recommendationMean = 1.0` | 1. Load a stock with mean = 1.0. | Bar is 100% filled in emerald. Label shows "Strong Buy" in emerald. | P1 |
| TC-044 | Analyst | Buy — ~80% emerald bar | `recommendationMean = 2.0` | 1. Load a stock with mean = 2.0. | Bar width ≈ 75% (`((5−2)/4)*100`). Label shows "Buy" in emerald. | P1 |
| TC-045 | Analyst | Hold — ~50% amber bar | `recommendationMean = 3.0` | 1. Load a stock with mean = 3.0. | Bar width ≈ 50%. Label shows "Hold" in amber. | P1 |
| TC-046 | Analyst | Sell — ~25% red bar | `recommendationMean = 4.0` | 1. Load a stock with mean = 4.0. | Bar width ≈ 25%. Label shows "Sell" in red. | P1 |
| TC-047 | Analyst | Strong Sell — ~0% red bar | `recommendationMean = 5.0` | 1. Load a stock with mean = 5.0. | Bar width ≈ 0%. Label shows "Strong Sell" in red. | P1 |
| TC-048 | Analyst | Boundary at 1.5 (Strong Buy / Buy) | `recommendationMean = 1.5` | 1. Load stock with mean = 1.5. | Label shows "Strong Buy" (mean < 1.5 is Strong Buy, so mean = 1.5 crosses to "Buy"). Label is "Buy" in emerald. | P2 |
| TC-049 | Analyst | Boundary at 2.5 (Buy / Hold) | `recommendationMean = 2.5` | 1. Load stock with mean = 2.5. | Label shows "Hold" in amber. | P2 |
| TC-050 | Analyst | Price target with range displayed | `targetMeanPrice=200, targetLowPrice=160, targetHighPrice=240` | 1. Load relevant ticker. | Shows "Target: $200.00" and below it "$160.00 – $240.00". | P1 |
| TC-051 | Analyst | Analyst count shown | `numberOfAnalystOpinions = 42` | 1. Load relevant ticker. | Top-right corner shows "42 analysts". | P2 |
| TC-052 | Analyst | Bar absent when analyst data is null | API returns null analyst | 1. Trigger null analyst scenario. | Analyst bar component is not present in the DOM. | P1 |
| TC-053 | Analyst | Missing price target shows dash | `targetMeanPrice = null` | 1. Load ticker with no price target. | Target area shows "—" and no range is shown. | P2 |

---

## Feature: News Feed (Backend)

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-054 | News | Default 10 news items returned | Backend running | `curl http://localhost:8000/api/news/AAPL` | Response is a JSON array with at most 10 items. Each item has `title`, `publisher`, `url`, `publishedAt`, `summary` keys. | P1 |
| TC-055 | News | Custom limit parameter | Backend running | `curl "http://localhost:8000/api/news/AAPL?limit=3"` | Response is a JSON array with at most 3 items. | P1 |
| TC-056 | News | Limit upper boundary (20) | Backend running | `curl "http://localhost:8000/api/news/AAPL?limit=20"` | Response is a JSON array with at most 20 items. HTTP 200. | P2 |
| TC-057 | News | Limit below minimum (0) | Backend running | `curl "http://localhost:8000/api/news/AAPL?limit=0"` | HTTP 422 Unprocessable Entity (FastAPI validation rejects `ge=1` constraint). | P2 |
| TC-058 | News | Limit above maximum (21) | Backend running | `curl "http://localhost:8000/api/news/AAPL?limit=21"` | HTTP 422 Unprocessable Entity (FastAPI validation rejects `le=20` constraint). | P2 |
| TC-059 | News | Invalid ticker returns 400 | Backend running | `curl "http://localhost:8000/api/news/AAPL<script>"` | HTTP 400 with detail "Invalid ticker symbol". | P1 |
| TC-060 | News | Ticker too long returns 400 | Backend running | `curl "http://localhost:8000/api/news/TOOLONGTICKER"` | HTTP 400 with detail "Invalid ticker symbol". | P1 |

---

## Feature: Backend API — Stock Endpoints

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-061 | API | Combined endpoint returns all three keys | Backend running | `curl "http://localhost:8000/api/stock/AAPL?period=6mo"` | HTTP 200. JSON body has `history` (array), `info` (object), `analyst` (object). | P1 |
| TC-062 | API | History records have correct shape | Backend running | `curl "http://localhost:8000/api/stock/AAPL/history?period=1mo"` | Each record has keys: `date` (YYYY-MM-DD string), `open`, `high`, `low`, `close` (4 d.p. floats), `volume` (integer). | P1 |
| TC-063 | API | Info object contains expected fields | Backend running | `curl http://localhost:8000/api/stock/AAPL/info` | Response object has `ticker`, `name`, `sector`, `industry`, `currency`, `currentPrice`, `marketCap`, `trailingPE`, `forwardPE`, `eps`, `week52High`, `week52Low`, `beta`, `dividendYield`. | P1 |
| TC-064 | API | Analyst object contains expected fields | Backend running | `curl http://localhost:8000/api/stock/AAPL/analyst` | Response has `ticker`, `recommendationKey`, `recommendationMean`, `targetMeanPrice`, `targetHighPrice`, `targetLowPrice`, `numberOfAnalystOpinions`. | P1 |
| TC-065 | API | Valid period 1mo | Backend running | `curl "http://localhost:8000/api/stock/AAPL?period=1mo"` | HTTP 200. `history` array is non-empty. | P1 |
| TC-066 | API | Valid period 2y | Backend running | `curl "http://localhost:8000/api/stock/AAPL?period=2y"` | HTTP 200. `history` array is non-empty. | P2 |
| TC-067 | API | Invalid period returns 400 | Backend running | `curl "http://localhost:8000/api/stock/AAPL?period=10y"` | HTTP 400. Detail lists: "Invalid period. Allowed: 1mo, 1y, 2y, 3mo, 6mo". | P1 |
| TC-068 | API | Invalid period "daily" returns 400 | Backend running | `curl "http://localhost:8000/api/stock/AAPL?period=daily"` | HTTP 400 with invalid period detail. | P1 |
| TC-069 | API | Ticker with special invalid chars returns 400 | Backend running | `curl "http://localhost:8000/api/stock/AA%20PL"` (space) | HTTP 400 with "Invalid ticker symbol". | P1 |
| TC-070 | API | Ticker longer than 10 chars returns 400 | Backend running | `curl "http://localhost:8000/api/stock/TOOLONGTICKER"` | HTTP 400 with "Invalid ticker symbol". | P1 |
| TC-071 | API | Empty ticker returns 400 | Backend running | `curl "http://localhost:8000/api/stock//"` | HTTP 400 or HTTP 404 (FastAPI routing). Detail does not expose internal paths. | P2 |
| TC-072 | API | Unknown ticker returns 404 | Backend running | `curl "http://localhost:8000/api/stock/ZZZZZZZ?period=1mo"` | HTTP 404. Detail: "No data found for ZZZZZZZ". | P1 |
| TC-073 | API | Ticker case normalised | Backend running | `curl "http://localhost:8000/api/stock/aapl?period=1mo"` | HTTP 200. `info.ticker` value is "AAPL" (uppercased). | P2 |
| TC-074 | API | Dot in ticker accepted (BRK.B) | Backend running | `curl "http://localhost:8000/api/stock/BRK.B?period=1mo"` | HTTP 200. Valid history returned. | P2 |
| TC-075 | API | Hyphen in ticker accepted (if applicable) | Backend running | A ticker containing "-" if one exists on Yahoo Finance | HTTP 200 and valid history. | P3 |
| TC-076 | API | Caret in ticker accepted (index like ^GSPC) | Backend running | `curl "http://localhost:8000/api/stock/%5EGSPC?period=1mo"` | HTTP 200 and valid history data. | P3 |

---

## Feature: Theme Toggle

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-077 | Theme | Toggle from dark to light | App loaded in dark mode | 1. Click the theme toggle button in navbar. | `dark` class is removed from `<html>`. Button shows moon icon. UI background lightens. | P1 |
| TC-078 | Theme | Toggle from light to dark | App loaded in light mode | 1. Click the theme toggle button. | `dark` class is added to `<html>`. Button shows sun icon. | P1 |
| TC-079 | Theme | Theme persists across reload | User switches to light theme | 1. Switch to light. 2. Reload. | App loads in light theme. `stock-theme` key in localStorage = "light". | P1 |
| TC-080 | Theme | OS dark mode respected on first load | Clear localStorage; OS in dark mode | 1. Clear localStorage. 2. Load app. | App opens in dark theme without toggle. | P2 |
| TC-081 | Theme | OS light mode respected on first load | Clear localStorage; OS in light mode | 1. Clear localStorage. 2. Load app. | App opens in light theme. | P2 |

---

## Feature: Cross-Feature Interactions

| TC-ID | Feature | Title | Preconditions | Test Steps | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-082 | Cross | Rapid ticker switch does not show stale data | App loaded; network is slow | 1. Click "MSFT" in watchlist. 2. Before data loads, click "GOOGL". | When data loads, only GOOGL data is displayed. MSFT data is not shown. No AbortError appears in UI. | P1 |
| TC-083 | Cross | Period change while ticker switch in flight | App loaded | 1. Click "TSLA". 2. While loading, click "1M" period. | When settled, chart shows TSLA data at 1M period. No double-fetch leftover from 6M. | P2 |
| TC-084 | Cross | Search Enter adds non-watchlist ticker to view but not sidebar | App loaded; "PLTR" not in watchlist | 1. Type "PLTR" and press Enter. | Chart and metrics update for PLTR. PLTR does not appear in the sidebar. | P1 |
| TC-085 | Cross | Add via search then remove from sidebar | "COIN" not in watchlist | 1. Add COIN via "+ Watch". 2. Remove COIN via "×". | COIN disappears from sidebar. If COIN was active, first remaining ticker becomes active. | P1 |
| TC-086 | Cross | Metrics and analyst bar both hidden during loading | Any ticker | 1. Click a ticker. 2. Observe before data returns. | Neither MetricsGrid nor AnalystBar is visible during loading. Only the skeleton card shows. | P1 |
| TC-087 | Cross | Theme does not affect watchlist state | User switches theme | 1. Add "COIN" to watchlist. 2. Toggle theme. 3. Inspect sidebar. | "COIN" is still present. Watchlist unchanged. | P2 |
| TC-088 | Cross | Watchlist persists across ticker navigation | Watchlist = [AAPL, MSFT, COIN] | 1. Navigate to MSFT. 2. Navigate to COIN. 3. Reload. | After reload, all three tickers are still in the sidebar in the same order. | P1 |
| TC-089 | Cross | Health check endpoint available | Backend running | `curl http://localhost:8000/health` | HTTP 200 (confirms backend is alive before running other API tests). | P1 |
| TC-090 | Cross | Frontend falls back gracefully when backend is down | Backend not running | 1. Start frontend only. 2. Load app. | Red error card appears showing a meaningful error message. App does not crash or show blank screen. | P2 |

---

## Boundary & Edge-Case Reference Summary

| Boundary | Component | Value Tested | TC-IDs |
|---|---|---|---|
| Ticker max length = 10 chars | Backend `_validate()` | 11-char ticker | TC-070, TC-060 |
| Ticker min length = 1 char (empty rejected) | Backend `_validate()` | Empty string | TC-071 |
| Allowed ticker characters | Backend `_validate()` | Space, `<`, `>` | TC-069, TC-059 |
| Allowed periods | Backend `_check_period()` | `10y`, `daily`, `2y` (valid boundary) | TC-067, TC-068, TC-066 |
| Search suggestions max = 6 | SearchBar | Single-char prefix | TC-014 |
| Analyst mean = 1.0 (floor) | AnalystBar | pct = 100% | TC-043 |
| Analyst mean = 5.0 (ceiling) | AnalystBar | pct = 0% | TC-047 |
| Analyst boundaries at 1.5, 2.5, 3.5, 4.5 | AnalystBar | Label transitions | TC-048, TC-049 |
| Null metric values | MetricsGrid | `null` → "—" / "N/A" | TC-035, TC-036 |
| Market cap abbreviation thresholds | MetricsGrid | $3T, $25B | TC-038, TC-039 |
| News limit: min = 1, max = 20 | News router | 0, 21 | TC-057, TC-058 |
| Empty watchlist | WatchlistContext | All tickers removed | TC-007 |
| Corrupted localStorage | WatchlistContext | Invalid JSON | TC-009 |
