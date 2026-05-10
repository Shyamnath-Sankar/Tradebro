import { BarChart3, SlidersHorizontal } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import { marketCards } from '../data/mockData'

export default function MarketsScreen({ onNavigate }) {
  return (
    <section className="screen-enter-up h-full bg-background">
      <div className="screen-scroll pb-nav px-5 pt-5">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-black text-main">Charts</h1>
          <button type="button" className="tap-target rounded-full bg-surface p-3 text-main shadow-card ring-1 ring-border">
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </header>
        <div className="mt-7 grid gap-3">
          {marketCards.map((market) => (
            <article key={market.symbol} className="card card-mount flex items-center justify-between rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary"><BarChart3 className="h-6 w-6" /></div>
                <div>
                  <h2 className="font-black text-main">{market.symbol}</h2>
                  <p className="text-sm font-medium text-muted">{market.price}</p>
                </div>
              </div>
              <span className={`font-black ${market.direction === 'up' ? 'text-bullish' : 'text-bearish'}`}>{market.change}</span>
            </article>
          ))}
        </div>
      </div>
      <BottomNav active="markets" onNavigate={onNavigate} />
    </section>
  )
}
