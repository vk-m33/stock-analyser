import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../utils/api'

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    title: 'Live Price Tracking',
    desc: 'Real-time quotes updated every 5 seconds during market hours.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
    title: 'Candlestick Charts',
    desc: 'Intraday 1-minute candles alongside long-term historical area charts.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l3 3" />
      </svg>
    ),
    title: 'Analyst Ratings',
    desc: 'Consensus ratings, price targets, and fundamental metrics at a glance.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    title: 'Portfolio Tracker',
    desc: 'Track positions with live P&L, day gain, and total value.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
        <line x1="6" y1="1" x2="6" y2="4" />
        <line x1="10" y1="1" x2="10" y2="4" />
        <line x1="14" y1="1" x2="14" y2="4" />
      </svg>
    ),
    title: 'Watchlist',
    desc: 'Save and monitor your favourite tickers, persisted across sessions.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
        <line x1="4" y1="22" x2="4" y2="15" />
      </svg>
    ),
    title: 'Latest News',
    desc: 'Recent headlines for any ticker pulled directly from Yahoo Finance.',
  },
]

const DOWNLOAD_URL = 'https://github.com/vk-m33/stock-analyser/releases/latest/download/Stock.Analyser_0.1.0_x64_en-US.msi'

export default function Landing() {
  // Wake the Render free-tier backend in the background so it's ready
  // by the time the user clicks "Open in Browser".
  useEffect(() => {
    fetch(apiUrl('/health')).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg className="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            <span className="text-base font-bold tracking-tight">Stock Analyser</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/vk-m33/stock-analyser"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              GitHub
            </a>
            <Link
              to="/app"
              className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl transition-colors font-medium"
            >
              Open App
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          Free &amp; Open Source
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Stock analysis,<br />
          <span className="text-indigo-400">no subscription required</span>
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10">
          Real-time quotes, candlestick charts, analyst ratings, portfolio tracking,
          and the latest news — all powered by Yahoo Finance. Use it in your browser
          or download the desktop app for Windows.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/app"
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-2xl transition-colors text-base"
          >
            Open in Browser
          </Link>
          <a
            href={DOWNLOAD_URL}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold px-8 py-3.5 rounded-2xl transition-colors text-base border border-gray-700"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download for Windows
          </a>
        </div>
        <p className="mt-4 text-xs text-gray-600">Windows 10/11 · v0.1.0 · MSI installer</p>
      </section>

      {/* Mock chart preview */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="border-b border-gray-800 px-6 py-4 flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-gray-700" />
              <span className="w-3 h-3 rounded-full bg-gray-700" />
              <span className="w-3 h-3 rounded-full bg-gray-700" />
            </div>
            <span className="text-sm text-gray-500 font-mono">AAPL — Apple Inc.</span>
            <span className="ml-auto text-sm text-emerald-400 font-semibold">+1.24%</span>
          </div>
          <div className="p-6">
            <svg viewBox="0 0 800 200" className="w-full h-auto" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,160 C40,150 80,130 120,120 C160,110 200,125 240,105 C280,85 320,90 360,70 C400,50 440,60 480,45 C520,30 560,50 600,35 C640,20 680,30 720,20 C750,14 780,18 800,15 L800,200 L0,200 Z"
                fill="url(#chartGrad)"
              />
              <path
                d="M0,160 C40,150 80,130 120,120 C160,110 200,125 240,105 C280,85 320,90 360,70 C400,50 440,60 480,45 C520,30 560,50 600,35 C640,20 680,30 720,20 C750,14 780,18 800,15"
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
              />
            </svg>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              {[
                { label: 'Market Cap', value: '3.21T' },
                { label: 'P/E Ratio', value: '32.4' },
                { label: 'Price Target', value: '$215.00' },
                { label: 'Analyst Rating', value: 'Buy' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-800 rounded-xl px-4 py-3">
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <p className="text-sm font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon, title, desc }) => (
            <div key={title} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors">
              <div className="text-indigo-400 mb-4">{icon}</div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to start?</h2>
          <p className="text-gray-400 mb-8">No sign-up. No API keys. Just open the app and search a ticker.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-2xl transition-colors"
            >
              Open in Browser
            </Link>
            <a
              href={DOWNLOAD_URL}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold px-8 py-3.5 rounded-2xl transition-colors border border-gray-700"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download for Windows
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            <span>Stock Analyser</span>
          </div>
          <span>Market data from Yahoo Finance · Not financial advice</span>
          <a
            href="https://github.com/vk-m33/stock-analyser"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-400 transition-colors"
          >
            View source on GitHub
          </a>
        </div>
      </footer>
    </div>
  )
}
