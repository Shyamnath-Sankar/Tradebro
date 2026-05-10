import { useEffect, useState } from 'react'
import { LayoutGrid, Clock, ChevronRight } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import { getAnalyses } from '../services/storage'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function firstName(user) {
  return user?.displayName?.split(' ')[0] || 'Trader'
}

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function HomeScreen({ user, onNavigate, onOpenAnalysis }) {
  const [analyses, setAnalyses] = useState([])

  useEffect(() => {
    getAnalyses().then((saved) => setAnalyses(saved || []))
  }, [])

  const watchlistItems = analyses.filter((a) => a.isWatchlisted).slice(0, 4)
  const recentScans = analyses.slice(0, 6) // Show latest 6 scans

  return (
    <section className="screen-enter-up h-full bg-background">
      <div className="screen-scroll pb-nav">
        {/* Header */}
        <div className="bg-surface px-5 pb-6 pt-5 rounded-b-3xl shadow-sm">
          <header className="flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-[28px] font-black leading-tight text-main">
                {greeting()},
              </h1>
              <p className="mt-0.5 text-[22px] font-black text-primary">
                {firstName(user)} 👋
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="tap-target h-12 w-12 overflow-hidden rounded-full bg-surface shadow-md ring-1 ring-border"
            >
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="h-full w-full rounded-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-primary/10 text-base font-black text-primary">
                  {firstName(user)[0]}
                </span>
              )}
            </button>
          </header>
          <p className="mt-3 text-sm font-medium text-muted">
            Ready to find your next winning trade?
          </p>
        </div>

        {/* Watchlist Grid (Top 4) */}
        <div className="mt-6 px-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4.5 w-4.5 text-primary" />
              <h2 className="text-sm font-black tracking-wide text-main">Watchlist</h2>
            </div>
          </div>
          
          {watchlistItems.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                {watchlistItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenAnalysis(item)}
                    className="tap-target flex flex-col justify-between rounded-2xl bg-surface p-3.5 shadow-sm ring-1 ring-border text-left h-28"
                  >
                    <div>
                      <h3 className="font-bold text-main truncate text-sm">{item.stock || item.symbol}</h3>
                      <p className="mt-0.5 text-[10px] font-medium text-muted truncate">
                        {item.ticker || item.exchange || ''}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[9px] font-black ${
                          item.trend === 'BULLISH'
                            ? 'bg-bullish/10 text-bullish'
                            : item.trend === 'BEARISH'
                              ? 'bg-bearish/10 text-bearish'
                              : 'bg-neutral/10 text-neutral'
                        }`}
                      >
                        {item.trend}
                      </span>
                      <span className="text-[10px] font-bold text-main">{item.confidence || 70}%</span>
                    </div>
                  </button>
                ))}
              </div>
              {analyses.length > 4 && (
                <button
                  type="button"
                  onClick={() => onNavigate('watchlist')}
                  className="tap-target mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-surface py-3 text-xs font-bold text-primary shadow-sm ring-1 ring-border"
                >
                  Show More <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </>
          ) : (
            <div className="rounded-2xl bg-surface p-6 text-center ring-1 ring-border shadow-sm">
              <p className="text-sm font-medium text-muted">No items in your watchlist.</p>
              <button onClick={() => onNavigate('scan')} className="mt-2 text-xs font-bold text-primary">Scan a chart to add items</button>
            </div>
          )}
        </div>

        {/* Recent Scans */}
        {recentScans.length > 0 && (
          <div className="mt-8 px-5">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-primary" />
              <h2 className="text-sm font-black tracking-wide text-main">Recent Scans</h2>
            </div>
            <div className="space-y-3">
              {recentScans.map((analysis) => (
                <button
                  key={analysis.id}
                  type="button"
                  onClick={() => onOpenAnalysis(analysis)}
                  className="tap-target w-full flex items-center justify-between rounded-2xl bg-surface p-4 text-left shadow-sm ring-1 ring-border"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-main text-sm truncate">{analysis.stock || analysis.symbol}</h3>
                    <p className="mt-0.5 text-xs font-medium text-muted">
                      {formatTime(analysis.timestamp) || analysis.time || 'Recently'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`shrink-0 rounded-lg px-2 py-1 text-[9px] font-black ${
                        analysis.trend === 'BULLISH'
                          ? 'bg-bullish/10 text-bullish'
                          : analysis.trend === 'BEARISH'
                            ? 'bg-bearish/10 text-bearish'
                            : 'bg-neutral/10 text-neutral'
                      }`}
                    >
                      {analysis.trend}
                    </span>
                    <ChevronRight className="h-4 w-4 text-dim" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="h-8" />
      </div>
      <BottomNav active="home" onNavigate={onNavigate} />
    </section>
  )
}
