import { useEffect, useMemo, useState } from 'react'
import { Newspaper, Clock, ExternalLink, SlidersHorizontal, X, Check } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import { fetchMarketNews } from '../services/news'
import { getSettings, saveSettings } from '../services/storage'

const TIME_FILTERS = [
  { key: '1h', label: '1 Hour', ms: 3600000 },
  { key: '3h', label: '3 Hours', ms: 10800000 },
  { key: '6h', label: '6 Hours', ms: 21600000 },
  { key: '12h', label: '12 Hours', ms: 43200000 },
  { key: '24h', label: '24 Hours', ms: 86400000 },
  { key: 'all', label: 'All Time', ms: Infinity },
]

const MARKET_FILTERS = [
  { key: 'Forex', label: 'Forex' },
  { key: 'Crypto', label: 'Crypto' },
  { key: 'Stocks', label: 'Stocks' },
  { key: 'Commodities', label: 'Commodities' },
  { key: 'Economy', label: 'Economy' },
  { key: 'Markets', label: 'Markets' },
]

const IMPACT_FILTERS = [
  { key: 'high', label: 'High Impact' },
  { key: 'medium', label: 'Medium Impact' },
  { key: 'low', label: 'Low Impact' },
]

function categoryColor(category) {
  const map = {
    Forex: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    Crypto: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    Stocks: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    Economy: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    Commodities: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    Markets: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
  }
  return map[category] || 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
}

function NewsCardSkeleton() {
  return (
    <div className="rounded-2xl bg-surface p-4 ring-1 ring-border">
      <div className="flex items-center gap-2">
        <div className="h-4 w-16 animate-pulse rounded-lg bg-elevated" />
        <div className="h-3 w-12 animate-pulse rounded bg-elevated" />
      </div>
      <div className="mt-3 h-4 w-full animate-pulse rounded bg-elevated" />
      <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-elevated" />
      <div className="mt-3 h-3 w-full animate-pulse rounded bg-elevated" />
    </div>
  )
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap-target flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all whitespace-nowrap ${
        active
          ? 'bg-primary text-white shadow-sm'
          : 'bg-surface text-muted ring-1 ring-border'
      }`}
    >
      {active && <Check className="h-3 w-3" />}
      {label}
    </button>
  )
}

export default function NewsScreen({ onNavigate }) {
  const [news, setNews] = useState([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  // Multi-select filter state
  const [selectedTime, setSelectedTime] = useState('all')
  const [selectedMarkets, setSelectedMarkets] = useState([])
  const [selectedImpacts, setSelectedImpacts] = useState([])

  useEffect(() => {
    getSettings().then((settings) => {
      if (settings.newsFilters) {
        setSelectedTime(settings.newsFilters.time || 'all')
        setSelectedMarkets(settings.newsFilters.markets || [])
        setSelectedImpacts(settings.newsFilters.impacts || [])
      }
    })

    fetchMarketNews()
      .then(setNews)
      .catch(() => setNews([]))
      .finally(() => setNewsLoading(false))
  }, [])

  function saveFilters(time, markets, impacts) {
    saveSettings({ newsFilters: { time, markets, impacts } })
  }

  function toggleMarket(key) {
    setSelectedMarkets((prev) => {
      const next = prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
      saveFilters(selectedTime, next, selectedImpacts)
      return next
    })
  }

  function toggleImpact(key) {
    setSelectedImpacts((prev) => {
      const next = prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
      saveFilters(selectedTime, selectedMarkets, next)
      return next
    })
  }

  function changeTime(key) {
    setSelectedTime(key)
    saveFilters(key, selectedMarkets, selectedImpacts)
  }

  function clearFilters() {
    setSelectedTime('all')
    setSelectedMarkets([])
    setSelectedImpacts([])
    saveFilters('all', [], [])
  }

  const activeFilterCount =
    (selectedTime !== 'all' ? 1 : 0) + selectedMarkets.length + selectedImpacts.length

  const filteredNews = useMemo(() => {
    let items = [...news]

    // Time filter
    const timeFilter = TIME_FILTERS.find((t) => t.key === selectedTime)
    if (timeFilter && timeFilter.ms !== Infinity) {
      const cutoff = Date.now() - timeFilter.ms
      items = items.filter((item) => item.pubDate && new Date(item.pubDate).getTime() >= cutoff)
    }

    // Market filter (multi-select)
    if (selectedMarkets.length > 0) {
      items = items.filter((item) => selectedMarkets.includes(item.category))
    }

    // Impact filter - derive impact from keywords in title/description
    if (selectedImpacts.length > 0) {
      items = items.filter((item) => {
        const text = `${item.title} ${item.description}`.toLowerCase()
        const hasHighImpact = /fed|rate|nfp|payroll|gdp|cpi|inflation|war|crash|crisis|breaking/i.test(text)
        const hasMedImpact = /earnings|rally|surge|drop|policy|data|forecast|ecb|boj|rbi/i.test(text)
        if (selectedImpacts.includes('high') && hasHighImpact) return true
        if (selectedImpacts.includes('medium') && hasMedImpact) return true
        if (selectedImpacts.includes('low') && !hasHighImpact && !hasMedImpact) return true
        return false
      })
    }

    return items
  }, [news, selectedTime, selectedMarkets, selectedImpacts])

  return (
    <section className="screen-enter-up h-full bg-background">
      <div className="screen-scroll pb-nav px-5 pt-5">
        <header className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-black text-main">Market News</h1>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`tap-target relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-primary text-white'
                : 'bg-surface text-muted ring-1 ring-border'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-black text-primary">
                {activeFilterCount}
              </span>
            )}
          </button>
        </header>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mb-5 rounded-2xl bg-surface p-4 ring-1 ring-border shadow-sm animate-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-black text-main">Filter News</h3>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="tap-target text-xs font-bold text-bearish">
                  Clear All
                </button>
              )}
            </div>

            {/* Time */}
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider mb-2">Time</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {TIME_FILTERS.map((t) => (
                <FilterChip
                  key={t.key}
                  label={t.label}
                  active={selectedTime === t.key}
                  onClick={() => changeTime(t.key)}
                />
              ))}
            </div>

            {/* Markets */}
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider mb-2">Markets</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {MARKET_FILTERS.map((m) => (
                <FilterChip
                  key={m.key}
                  label={m.label}
                  active={selectedMarkets.includes(m.key)}
                  onClick={() => toggleMarket(m.key)}
                />
              ))}
            </div>

            {/* Impact */}
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider mb-2">Impact</p>
            <div className="flex flex-wrap gap-2">
              {IMPACT_FILTERS.map((i) => (
                <FilterChip
                  key={i.key}
                  label={i.label}
                  active={selectedImpacts.includes(i.key)}
                  onClick={() => toggleImpact(i.key)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Results count */}
        {!newsLoading && (
          <p className="mb-3 text-xs font-medium text-muted">
            {filteredNews.length} {filteredNews.length === 1 ? 'article' : 'articles'}
            {activeFilterCount > 0 && ' (filtered)'}
          </p>
        )}

        <div className="space-y-4">
          {newsLoading ? (
            <>
              <NewsCardSkeleton />
              <NewsCardSkeleton />
              <NewsCardSkeleton />
              <NewsCardSkeleton />
            </>
          ) : filteredNews.length > 0 ? (
            filteredNews.map((item) => (
              <a
                key={item.id}
                href={item.link || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-target block rounded-2xl bg-surface p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] ring-1 ring-border transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${categoryColor(item.category)}`}>
                      {item.category}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-medium text-dim">
                    <Clock className="h-3 w-3" />
                    {item.timeAgo}
                  </span>
                </div>
                <h3 className="mt-3 text-[14px] font-bold leading-snug text-main">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 text-xs leading-relaxed text-muted line-clamp-3">
                    {item.description}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-primary">
                  <span>{item.source}</span>
                  <ExternalLink className="h-3 w-3" />
                </div>
              </a>
            ))
          ) : (
            <div className="rounded-2xl bg-surface p-6 text-center ring-1 ring-border">
              <Newspaper className="mx-auto h-8 w-8 text-dim" />
              <p className="mt-3 text-sm font-medium text-muted">
                {activeFilterCount > 0 ? 'No articles match your filters.' : 'Unable to load news right now.'}
              </p>
              {activeFilterCount > 0 ? (
                <button onClick={clearFilters} className="mt-2 text-xs font-bold text-primary">Clear Filters</button>
              ) : (
                <p className="mt-1 text-xs text-dim">Check your internet connection and try again.</p>
              )}
            </div>
          )}
        </div>
      </div>
      <BottomNav active="news" onNavigate={onNavigate} />
    </section>
  )
}
