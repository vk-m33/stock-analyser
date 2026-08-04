# Business Requirements Document — Stock Analyser

**Version:** 1.0  
**Date:** 2026-08-04  
**Application:** Stock Analyser (Tauri v2 + React + FastAPI)  
**Data source:** Yahoo Finance via yfinance (no API keys required)

---

## 1. Stakeholders & Roles

| Role | Description |
|---|---|
| Retail investor | Primary user. Monitors a personal watchlist, reads price charts and key metrics, checks analyst consensus, and reads news headlines. |
| Developer | Operates the backend API, runs the Tauri desktop build, and extends the codebase. |

---

## 2. Functional Requirements

### 2.1 Watchlist Management

**FR-001 — Default watchlist**  
On first launch (no `stock-watchlist` key in localStorage), the watchlist shall be pre-populated with `['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']`.

**FR-002 — Add ticker to watchlist**  
A retail investor shall be able to add a ticker to the watchlist by clicking the "+ Watch" button in a search suggestion row. The ticker is uppercased and trimmed before being stored.

**FR-003 — Duplicate prevention**  
Attempting to add a ticker that already exists in the watchlist shall be a no-op; the watchlist order is unchanged.

**FR-004 — Remove ticker from watchlist**  
A retail investor shall be able to remove a ticker by hovering over its row in the sidebar and clicking the "×" remove button. The click event is isolated (does not also trigger selection).

**FR-005 — Watchlist persistence**  
The watchlist shall be serialised as a JSON array and written to `localStorage` under the key `stock-watchlist` on every add or remove. The list shall be restored from this key on next application load.

**FR-006 — Select active ticker from sidebar**  
Clicking a watchlist row (anywhere except the "×" button) shall set that ticker as the active ticker and trigger a data fetch.

**FR-007 — Auto-select on active ticker removal**  
When the currently active ticker is removed from the watchlist, the application shall automatically select `watchlist[0]` (the new first item) as the active ticker. If the watchlist becomes empty, the active ticker is unchanged.

**FR-008 — Reorder watchlist**  
The `WatchlistContext` shall expose a `reorder(newOrder)` function that replaces the watchlist with an arbitrary new ordering and persists the change to localStorage. (A drag-and-drop UI is not yet wired to this function.)

---

### 2.2 Ticker Search

**FR-009 — Prefix-match suggestions**  
As a retail investor types into the search field, the application shall display up to 6 ticker suggestions from the built-in suggestions list by matching the query (case-insensitive) as a prefix against the uppercase ticker symbol. Suggestions appear only when the query is non-empty.

**FR-010 — Navigate to suggestion on click**  
Clicking a suggestion row in the dropdown shall (a) set that ticker as the active ticker and (b) clear the search field and close the dropdown. The ticker is not automatically added to the watchlist.

**FR-011 — Navigate to any ticker via Enter**  
Pressing Enter when the search field contains a non-whitespace string shall set `query.trim().toUpperCase()` as the active ticker, regardless of whether the ticker exists in the suggestions list.

**FR-012 — Clear search input**  
While query text is present, a clear ("×") button shall be visible. Clicking it shall reset the query to an empty string.

**FR-013 — Dropdown dismissal on outside click**  
Clicking anywhere outside the search bar component shall close the suggestions dropdown.

**FR-014 — "+ Watch" in suggestion adds to watchlist**  
Clicking the "+ Watch" button on a suggestion row shall both add the ticker to the watchlist and navigate to it (same effect as FR-010 plus FR-002).

---

### 2.3 Price Chart

**FR-015 — Combined data fetch**  
When the active ticker or period changes, the frontend shall call `GET /api/stock/{ticker}?period={period}` (the combined endpoint). The in-flight request for any prior ticker/period combination shall be cancelled via `AbortController`.

**FR-016 — Period selector**  
The chart panel shall offer four period options: **1M** (`1mo`), **3M** (`3mo`), **6M** (`6mo`), **1Y** (`1y`). The default period on application load shall be `6mo`. The currently active period button shall be visually highlighted.

**FR-017 — Close price area chart**  
The chart shall render a filled area line chart of daily closing prices, coloured indigo when the period return is non-negative and red when negative.

**FR-018 — Volume bar chart**  
The chart shall overlay daily volume as grey bars on a separate Y-axis (right-hand side).

**FR-019 — Period-start reference line**  
A dashed horizontal reference line shall be drawn at the closing price of the first data point of the selected period.

**FR-020 — Change and percentage change display**  
The chart panel header shall show the absolute price change and percentage change over the selected period. Positive values shall be displayed in emerald, negative in red.

**FR-021 — Loading and error states**  
While a data fetch is in progress, a pulsing skeleton card shall replace the chart panel, analyst bar, and metrics grid. If the fetch fails, a red error card showing the ticker symbol and error message shall be displayed instead.

**FR-022 — Empty chart fallback**  
If the API returns an empty `history` array, the chart area shall display the text "No chart data available" instead of a chart.

**FR-023 — Chart tooltip**  
Hovering over a data point shall display a tooltip showing the date, formatted closing price, and formatted volume.

---

### 2.4 Key Metrics Panel

**FR-024 — Core metrics display**  
The metrics grid shall display the following metrics sourced from the API `info` object: Market Cap, Trailing P/E, Forward P/E, EPS (TTM), 52W High, 52W Low, Beta, Dividend Yield.

**FR-025 — Analyst metrics display**  
When analyst data is present, the grid shall additionally display: Analyst Rating, Price Target (mean), Target High, and Number of Analysts.

**FR-026 — Null-safe formatting**  
Any metric whose underlying value is `null` or non-finite shall be displayed as "—". Dividend Yield shall be displayed as "N/A" when `null` (not "—"). Market Cap shall be abbreviated using T/B/M suffixes (trillions, billions, millions).

**FR-027 — Analyst rating colour coding**  
The "Analyst Rating" metric text shall be coloured emerald for `buy`/`strongBuy`, red for `sell`/`strongSell`, and amber for all other values.

---

### 2.5 Analyst Consensus Bar

**FR-028 — Consensus bar visualisation**  
The analyst bar shall render a single horizontal progress bar scaled from "Strong Sell" (left, 0%) to "Strong Buy" (right, 100%) using the formula `pct = ((5 - mean) / 4) * 100`, where `mean` is Yahoo Finance's `recommendationMean` (1 = Strong Buy, 5 = Strong Sell).

**FR-029 — Consensus label and colour**  
The bar and label colour shall follow:

| Condition | Label | Colour |
|---|---|---|
| `mean < 1.5` | Strong Buy | Emerald |
| `1.5 <= mean < 2.5` | Buy | Emerald |
| `2.5 <= mean < 3.5` | Hold | Amber |
| `3.5 <= mean < 4.5` | Sell | Red |
| `mean >= 4.5` | Strong Sell | Red |

**FR-030 — Price target display**  
The analyst bar shall display the mean analyst price target formatted as USD currency. When both `targetLowPrice` and `targetHighPrice` are present, the range shall be shown beneath the mean.

**FR-031 — Analyst count**  
The number of analyst opinions (`numberOfAnalystOpinions`) shall be shown in the top-right corner of the analyst bar.

**FR-032 — Graceful absent data**  
When `analyst` data is `null`, the analyst bar component shall render nothing.

---

### 2.6 News Feed

**FR-033 — News endpoint**  
`GET /api/news/{ticker}` shall return a list of recent news items for the given ticker. Each item shall include `title`, `publisher`, `url`, `publishedAt`, and `summary`.

**FR-034 — News limit parameter**  
The `limit` query parameter (integer, `1`–`20`, default `10`) shall cap the number of returned news items.

**FR-035 — News ticker validation**  
The news endpoint shall apply the same `_validate()` function as stock endpoints (FR-043), returning HTTP 400 for invalid ticker symbols.

---

### 2.7 Dark / Light Theme

**FR-036 — Theme toggle**  
A button in the navigation bar shall toggle between dark and light theme. In dark mode the button displays a sun icon; in light mode it displays a moon icon.

**FR-037 — Theme persistence**  
The current theme shall be persisted to `localStorage` under the key `stock-theme` and restored on application load.

**FR-038 — OS preference default**  
On first load (no `stock-theme` in localStorage), the theme shall default to the OS preference (`prefers-color-scheme`), falling back to dark if undetectable.

**FR-039 — Theme application**  
Switching to dark mode shall add the `dark` CSS class to `document.documentElement`; switching to light mode shall remove it.

---

### 2.8 Backend API

**FR-040 — Combined stock endpoint**  
`GET /api/stock/{ticker}?period={period}` shall return a JSON object with three keys: `history` (array of OHLCV day objects), `info` (fundamentals), and `analyst` (consensus data). History objects shall include `date`, `open`, `high`, `low`, `close` (rounded to 4 d.p.), and `volume` (integer).

**FR-041 — Individual endpoints**  
The backend shall also expose:
- `GET /api/stock/{ticker}/history?period={period}` — OHLCV only
- `GET /api/stock/{ticker}/info` — fundamentals only
- `GET /api/stock/{ticker}/analyst` — analyst consensus only

**FR-042 — Allowed periods**  
The backend shall accept periods: `1mo`, `3mo`, `6mo`, `1y`, `2y`. Any other value shall return HTTP 400 with a message listing allowed values.

**FR-043 — Ticker validation**  
The backend shall validate every ticker before forwarding it to yfinance. Validation rules: (a) convert to uppercase and strip whitespace, (b) reject empty strings, (c) reject tickers longer than 10 characters, (d) reject any character outside `[A-Z0-9.\-^]`. Violations shall return HTTP 400 with `"Invalid ticker symbol"`.

**FR-044 — No-data 404**  
If yfinance returns an empty DataFrame for the requested ticker and period, the backend shall return HTTP 404 with `"No data found for {ticker}"`.

**FR-045 — Upstream failure 502**  
If the yfinance call raises an exception (network error, rate limit, etc.), the backend shall return HTTP 502 with `"Market data unavailable"` or `"News data unavailable"` as appropriate.

---

## 3. Non-Functional Requirements

**NFR-001 — Response time**  
`GET /api/stock/{ticker}` (combined endpoint) shall complete within 5 seconds under normal Yahoo Finance availability.

**NFR-002 — No API keys**  
The application shall require no external API keys or credentials. All market data is sourced from Yahoo Finance through the yfinance library.

**NFR-003 — Security: ticker sanitisation**  
All ticker input from users shall pass through `_validate()` before being used in any downstream call. Raw user input must never be forwarded directly to yfinance.

**NFR-004 — Security: CORS**  
The FastAPI backend CORS policy shall allow only `http://localhost:5173` (Vite dev server) and `tauri://localhost` (packaged Tauri app). The origin `*` (wildcard) is prohibited.

**NFR-005 — Request cancellation**  
Changing the active ticker or period while a fetch is in progress shall cancel the in-flight HTTP request via `AbortController` to prevent race-condition state updates.

**NFR-006 — Desktop packaging**  
In production, the Python backend shall be compiled to a single executable using PyInstaller and registered as a Tauri sidecar. Tauri shall spawn it on application start and terminate it on exit.

**NFR-007 — localStorage persistence**  
Watchlist and theme settings shall be stored in `localStorage` and survive full page reloads and application restarts. Corrupted or missing `stock-watchlist` data shall fall back to the default five-ticker list without crashing.

**NFR-008 — Accessibility: theme button**  
The theme toggle button shall carry an `aria-label="Toggle theme"` attribute for screen-reader compatibility.

**NFR-009 — Lint compliance**  
All frontend code shall pass Oxlint without errors (`npm run lint`).

---

## 4. User Stories & Acceptance Criteria

### 4.1 Retail Investor Stories

---

#### US-101: View stock data for a watchlist item

**As a** retail investor  
**I want to** click a ticker in my watchlist sidebar  
**so that** I can immediately see its price chart, metrics, and analyst consensus.

**Acceptance criteria:**

```gherkin
Feature: Select ticker from watchlist

  Scenario: Selecting a watchlist item loads its dashboard
    Given the watchlist contains ["AAPL", "MSFT", "GOOGL", "TSLA", "NVDA"]
    And the application has loaded
    When I click "MSFT" in the watchlist sidebar
    Then "MSFT" is highlighted in the sidebar
    And a loading skeleton is displayed
    And when the fetch completes, the chart panel shows MSFT's company name and ticker
    And the metrics grid shows MSFT's market cap, P/E ratios, and other metrics
    And the analyst bar shows MSFT's consensus rating

  Scenario: Active ticker is visually distinguished
    Given the active ticker is "AAPL"
    When I view the watchlist sidebar
    Then the "AAPL" row is highlighted with an indigo background
    And all other rows have a grey/hover style
```

---

#### US-102: Search for and navigate to any ticker

**As a** retail investor  
**I want to** type a ticker symbol in the search bar  
**so that** I can view data for any stock, including ones not in my watchlist.

**Acceptance criteria:**

```gherkin
Feature: Ticker search

  Scenario: Prefix match shows up to 6 suggestions
    Given I focus the search bar
    When I type "A"
    Then a dropdown appears showing at most 6 tickers beginning with "A"
    And each suggestion has a "+ Watch" button beside it

  Scenario: Enter key navigates to an arbitrary ticker
    Given the search field is focused
    When I type "UBER" and press Enter
    Then the chart panel, metrics, and analyst bar update for UBER
    And the search field is cleared
    And UBER is not automatically added to the watchlist

  Scenario: Search is case-insensitive
    Given the search field is focused
    When I type "nvd"
    Then "NVDA" appears in the suggestions dropdown
```

---

#### US-103: Add a ticker to the watchlist

**As a** retail investor  
**I want to** add a ticker to my watchlist from the search dropdown  
**so that** it appears in the sidebar for quick future access.

**Acceptance criteria:**

```gherkin
Feature: Add ticker to watchlist

  Scenario: "+ Watch" adds ticker to watchlist and navigates to it
    Given "COIN" is not in the watchlist
    And I have typed "CO" in the search bar showing "COIN" as a suggestion
    When I click "+ Watch" next to "COIN"
    Then "COIN" is appended to the bottom of the watchlist sidebar
    And the chart panel updates to show COIN data
    And the search field is cleared

  Scenario: Adding a duplicate ticker is a no-op
    Given "AAPL" is already in the watchlist
    When I type "AAPL" and click "+ Watch"
    Then the watchlist still contains "AAPL" exactly once
    And the watchlist order is unchanged
```

---

#### US-104: Remove a ticker from the watchlist

**As a** retail investor  
**I want to** remove tickers I no longer follow  
**so that** my watchlist stays relevant.

**Acceptance criteria:**

```gherkin
Feature: Remove ticker from watchlist

  Scenario: Remove button appears on hover
    Given "TSLA" is in the watchlist and is not the active ticker
    When I hover over the "TSLA" row
    Then a "×" remove button becomes visible on the right side of the row

  Scenario: Clicking "×" removes the ticker
    Given "TSLA" is in the watchlist
    When I click "×" on the "TSLA" row
    Then "TSLA" is removed from the watchlist
    And "TSLA" no longer appears in the sidebar

  Scenario: Removing the active ticker auto-selects the first remaining ticker
    Given the active ticker is "AAPL"
    And the watchlist is ["AAPL", "MSFT", "GOOGL"]
    When I remove "AAPL"
    Then "MSFT" becomes the active ticker
    And the chart panel shows MSFT data
```

---

#### US-105: Watchlist and theme persist across sessions

**As a** retail investor  
**I want** my watchlist and theme preference to be saved  
**so that** I do not have to reconfigure the app every time I open it.

**Acceptance criteria:**

```gherkin
Feature: Persistent settings

  Scenario: Watchlist is restored after reload
    Given I have added "COIN" and "AMD" to the watchlist
    When I reload the application
    Then the watchlist still contains "COIN" and "AMD" in the same order

  Scenario: Theme is restored after reload
    Given I have toggled to light theme
    When I reload the application
    Then the UI renders in light theme without any flicker to dark

  Scenario: Corrupted localStorage falls back to defaults
    Given the "stock-watchlist" localStorage entry contains invalid JSON
    When the application loads
    Then the watchlist defaults to ["AAPL", "MSFT", "GOOGL", "TSLA", "NVDA"]
    And no error is thrown
```

---

#### US-106: Select a chart time period

**As a** retail investor  
**I want to** select 1M, 3M, 6M, or 1Y chart periods  
**so that** I can evaluate short-term and long-term price trends.

**Acceptance criteria:**

```gherkin
Feature: Chart period selector

  Scenario: Changing period reloads chart data
    Given the chart is showing AAPL with the 6M period selected
    When I click the "1Y" period button
    Then the "1Y" button is highlighted
    And a loading skeleton appears
    And when data loads the chart shows approximately 252 trading days

  Scenario: Period change displays correct return
    Given AAPL closed at $150 on the first day of the period
    And AAPL's current price is $165
    When the chart loads
    Then the header shows "+15.00 (+10.00%)" in emerald text
    And a dashed reference line appears at $150

  Scenario: Default period is 6M on first load
    When the application loads for the first time
    Then the "6M" button is highlighted in the chart period selector
```

---

#### US-107: Read key financial metrics

**As a** retail investor  
**I want to** see market cap, P/E, EPS, 52-week range, beta, dividend yield, and analyst targets in one panel  
**so that** I can evaluate a stock's valuation at a glance.

**Acceptance criteria:**

```gherkin
Feature: Key metrics panel

  Scenario: All 8 core metrics are displayed
    Given the active ticker is "AAPL"
    And the API returns valid info data
    When the dashboard loads
    Then the metrics grid shows Market Cap, Trailing P/E, Forward P/E, EPS (TTM),
         52W High, 52W Low, Beta, and Div. Yield

  Scenario: Null metric shown as dash
    Given a metric value returned by the API is null
    When the metrics grid renders
    Then the corresponding tile shows "—"

  Scenario: Dividend yield shown as N/A when absent
    Given a stock pays no dividend (dividendYield is null)
    When the metrics grid renders
    Then the "Div. Yield" tile shows "N/A"

  Scenario: Market cap abbreviated
    Given the market cap is 3,000,000,000,000 (3 trillion)
    When the metrics grid renders
    Then the "Market Cap" tile shows "$3.00T"
```

---

#### US-108: Check analyst consensus

**As a** retail investor  
**I want to** see the analyst consensus rating and price target  
**so that** I know what professional analysts think of a stock.

**Acceptance criteria:**

```gherkin
Feature: Analyst consensus bar

  Scenario: Buy consensus shows emerald bar
    Given the analyst recommendationMean is 1.8 (Buy)
    When the analyst bar renders
    Then the progress bar fills approximately 80% in emerald
    And the label shows "Buy" in emerald text
    And the number of analyst opinions is displayed

  Scenario: Hold consensus shows amber bar
    Given the analyst recommendationMean is 3.0 (Hold)
    When the analyst bar renders
    Then the bar is roughly 50% filled in amber
    And the label shows "Hold" in amber text

  Scenario: Price target range is displayed
    Given targetMeanPrice is $200, targetLowPrice is $160, targetHighPrice is $240
    When the analyst bar renders
    Then "Target: $200.00" is shown
    And "$160.00 – $240.00" range is shown beneath it

  Scenario: No analyst bar when data is absent
    Given the API returns null for analyst data
    When the analyst bar renders
    Then nothing is rendered (the bar component is absent from the DOM)
```

---

#### US-109: Toggle dark / light theme

**As a** retail investor  
**I want to** switch between dark and light themes  
**so that** I can use the app comfortably in different lighting conditions.

**Acceptance criteria:**

```gherkin
Feature: Theme toggle

  Scenario: Toggle to light theme
    Given the current theme is dark
    When I click the theme toggle button in the navigation bar
    Then the UI switches to light mode
    And the "dark" CSS class is removed from the html element
    And the button now shows a moon icon

  Scenario: Toggle back to dark theme
    Given the current theme is light
    When I click the theme toggle button
    Then the UI switches to dark mode
    And the "dark" CSS class is added to the html element
    And the button now shows a sun icon

  Scenario: OS dark-mode preference applied on first load
    Given no "stock-theme" key is in localStorage
    And the OS is set to dark mode
    When the application loads
    Then the UI starts in dark theme
```

---

### 4.2 Developer Stories

---

#### US-201: Backend ticker validation prevents injection

**As a** developer  
**I want** all tickers to be validated server-side before use  
**so that** arbitrary strings cannot be forwarded to yfinance.

**Acceptance criteria:**

```gherkin
Feature: Server-side ticker validation

  Scenario: Valid ticker returns data
    Given the backend is running
    When I send GET /api/stock/AAPL?period=6mo
    Then the response status is 200
    And the body contains "history", "info", and "analyst" keys

  Scenario: Ticker with invalid character returns 400
    When I send GET /api/stock/AAPL<script>
    Then the response status is 400
    And the body detail is "Invalid ticker symbol"

  Scenario: Ticker longer than 10 characters returns 400
    When I send GET /api/stock/TOOLONGTICKER
    Then the response status is 400
    And the body detail is "Invalid ticker symbol"

  Scenario: Invalid period returns 400
    When I send GET /api/stock/AAPL?period=10y
    Then the response status is 400
    And the body detail lists allowed periods: 1mo, 1y, 2y, 3mo, 6mo

  Scenario: Unknown ticker returns 404
    When I send GET /api/stock/ZZZZZZZ?period=1mo
    Then the response status is 404
    And the body detail contains "No data found for ZZZZZZZ"
```

---

#### US-202: Request cancellation prevents stale state

**As a** developer  
**I want** in-flight API requests to be cancelled when the user switches tickers  
**so that** a slow response from a previous ticker cannot overwrite the current ticker's data.

**Acceptance criteria:**

```gherkin
Feature: Request cancellation

  Scenario: Rapid ticker switching cancels prior requests
    Given the dashboard is showing AAPL data
    When I click "MSFT" and immediately click "GOOGL"
    Then only the GOOGL request completes and updates the UI
    And the MSFT request (if it was still in flight) is aborted
    And no error is displayed from the cancelled MSFT request
```

---
