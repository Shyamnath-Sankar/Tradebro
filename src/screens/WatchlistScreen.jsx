import { useEffect, useState } from 'react'
import { Search, Trash2, LayoutGrid } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import { getAnalyses, deleteAnalysis } from '../services/storage'

export default function WatchlistScreen({ onNavigate, onOpenAnalysis }) {
  const [analyses, setAnalyses] = useState([])
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('watchlist') // 'watchlist' | 'recent'

  useEffect(() => {
    getAnalyses().then((saved) => setAnalyses(saved || []))
  }, [])

  const filtered = search
    ? analyses.filter(
        (a) =>
          (a.stock || a.symbol || '').toLowerCase().includes(search.toLowerCase()) ||
          (a.ticker || '').toLowerCase().includes(search.toLowerCase())
      )
    : analyses

  const displayItems = activeTab === 'watchlist' 
    ? filtered.filter(a => a.isWatchlisted) 
    : filtered

  async function handleDelete(id) {
    await deleteAnalysis(id)
    setAnalyses((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <section className="screen-enter-up h-full bg-background">
      <div className="screen-scroll pb-nav px-5 pt-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-black text-main">Watchlist & Scans</h1>
          </div>
        </header>

        {/* Tabs */}
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-surface p-1 ring-1 ring-border">
          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${
              activeTab === 'watchlist' ? 'bg-background text-primary shadow-sm' : 'text-muted'
            }`}
          >
            Watchlist
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${
              activeTab === 'recent' ? 'bg-background text-primary shadow-sm' : 'text-muted'
            }`}
          >
            Recent Scans
          </button>
        </div>

        {/* Search */}
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 ring-1 ring-border shadow-sm">
          <Search className="h-4 w-4 text-dim" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm font-medium text-main outline-none placeholder:text-dim"
          />
        </div>

        {/* List */}
        <div className="mt-6 space-y-3">
          {displayItems.length > 0 ? (
            displayItems.map((item) => (
              <div key={item.id} className="flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAnalysis(item)}
                  className="tap-target flex-1 rounded-2xl bg-surface p-4 text-left shadow-[0_2px_12px_rgba(0,0,0,0.04)] ring-1 ring-border"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-main">{item.stock || item.symbol}</h3>
                      <p className="mt-1 text-xs font-medium text-muted">
                        {item.ticker || item.exchange} · {item.time || 'Saved'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black ${
                        item.trend === 'BULLISH'
                          ? 'bg-bullish/10 text-bullish'
                          : item.trend === 'BEARISH'
                            ? 'bg-bearish/10 text-bearish'
                            : 'bg-neutral/10 text-neutral'
                      }`}
                    >
                      {item.trend}
                    </span>
                  </div>
                  {item.summary && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{item.summary}</p>
                  )}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 rounded-full bg-background">
                      <div
                        className={`h-full rounded-full ${
                          item.trend === 'BEARISH'
                            ? 'bg-bearish'
                            : item.trend === 'NEUTRAL'
                              ? 'bg-neutral'
                              : 'bg-bullish'
                        }`}
                        style={{ width: `${item.confidence || 70}%` }}
                      />
                    </div>
                    <span className="text-xs font-black text-main">{item.confidence || 70}%</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="tap-target flex w-10 items-center justify-center rounded-2xl text-dim transition-colors hover:bg-bearish/10 hover:text-bearish"
                  aria-label={`Delete ${item.stock || item.symbol}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-muted">
                {search ? 'No matching items found.' : `No items in ${activeTab === 'watchlist' ? 'Watchlist' : 'Recent Scans'}.`}
              </p>
            </div>
          )}
        </div>
      </div>
      <BottomNav active="watchlist" onNavigate={onNavigate} />
    </section>
  )
}
