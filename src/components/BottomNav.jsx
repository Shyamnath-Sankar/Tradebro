import { Camera, ClockArrowUp, Home, Newspaper, UserRound, LayoutGrid } from 'lucide-react'

const tabs = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'watchlist', label: 'Watchlist', icon: LayoutGrid },
  { key: 'scan', label: 'Scan', icon: Camera, primary: true },
  { key: 'news', label: 'News', icon: Newspaper },
  { key: 'settings', label: 'Profile', icon: UserRound },
]

export default function BottomNav({ active, onNavigate }) {
  return (
    <nav className="nav-safe absolute bottom-0 left-0 right-0 z-40 border-t border-border bg-surface px-4 pt-2">
      <div className="grid grid-cols-5 items-end">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = active === tab.key
          if (tab.primary) {
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onNavigate('scan')}
                className="tap-target mx-auto -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-[0_8px_24px_rgba(22,119,255,0.35)] ring-[6px] ring-surface"
                aria-label="Scan chart"
              >
                <Icon className="h-6 w-6" />
              </button>
            )
          }
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onNavigate(tab.key)}
              className={`tap-target flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-primary' : 'text-dim'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
