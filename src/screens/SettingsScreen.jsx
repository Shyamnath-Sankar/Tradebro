import { Bell, ChevronRight, Crown, HelpCircle, Info, Languages, LogOut, Moon, Shield, Sun, UserRound, X } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import useTheme from '../hooks/useTheme'

const rows = [
  [UserRound, 'Account Settings', ''],
  [Crown, 'Subscription', ''],
  [Bell, 'Notifications', ''],
  [Languages, 'Language', 'English'],
  [Moon, 'Theme', 'Light'],
  [HelpCircle, 'Help & Support', ''],
  [Info, 'About tradebro', ''],
]

export default function SettingsScreen({ user, onNavigate, signOut }) {
  const { theme, toggleTheme } = useTheme()

  function firstName(u) {
    return u?.displayName?.split(' ')[0] || 'Trader'
  }

  return (
    <section className="screen-enter-bottom h-full bg-surface">
      <div className="screen-scroll pb-nav px-5 pt-5">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-black text-main">Profile</h1>
          <button type="button" onClick={() => onNavigate('home')} className="tap-target rounded-full p-2 text-muted">
            <X className="h-5 w-5" />
          </button>
        </header>

        <section className="mt-5 flex items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-full bg-surface shadow-[0_4px_20px_rgba(0,0,0,0.08)] ring-1 ring-border">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="h-full w-full rounded-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center rounded-full bg-primary/10 text-lg font-black text-primary">
                {firstName(user)[0]}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-lg font-black text-main">{user?.displayName || 'Trader'}</h2>
            <p className="mt-0.5 text-sm font-medium text-muted">{user?.email || 'user@tradebro.app'}</p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-4 ring-1 ring-amber-100/60 dark:ring-amber-900/40">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-100 dark:bg-amber-500/20 p-2.5 text-amber-500 dark:text-amber-400">
              <Crown className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-500">Premium</p>
              <h3 className="mt-0.5 text-sm font-black text-main">Premium Member</h3>
            </div>
            <ChevronRight className="h-4 w-4 text-amber-400 dark:text-amber-600" />
          </div>
        </section>

        <section className="mt-5 overflow-hidden rounded-2xl bg-surface ring-1 ring-border">
          <button
            type="button"
            onClick={toggleTheme}
            className="tap-target flex min-h-[52px] w-full items-center gap-4 border-b border-border px-4 text-left"
          >
            {theme === 'dark' ? <Moon className="h-4.5 w-4.5 text-muted" /> : <Sun className="h-4.5 w-4.5 text-muted" />}
            <span className="flex-1 text-sm font-semibold text-main">Theme</span>
            <span className="text-xs font-medium text-dim capitalize">{theme}</span>
            <ChevronRight className="h-4 w-4 text-[#d0d5dd] dark:text-[#334155]" />
          </button>
          
          {rows.map(([Icon, label, value]) => {
            if (label === 'Theme') return null;
            return (
              <button
                key={label}
                type="button"
                className="tap-target flex min-h-[52px] w-full items-center gap-4 border-b border-border px-4 text-left last:border-b-0"
              >
                <Icon className="h-4.5 w-4.5 text-muted" />
                <span className="flex-1 text-sm font-semibold text-main">{label}</span>
                {value && <span className="text-xs font-medium text-dim">{value}</span>}
                <ChevronRight className="h-4 w-4 text-[#d0d5dd] dark:text-[#334155]" />
              </button>
            )
          })}
        </section>

        <section className="mt-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-900/10 p-4 ring-1 ring-emerald-100/40 dark:ring-emerald-900/30">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-emerald-100 dark:bg-emerald-500/20 p-2.5 text-emerald-500 dark:text-emerald-400">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-main">AI-Powered Analysis</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted dark:text-emerald-100/50">
                tradebro uses advanced AI to analyze your charts. Your data stays private and secure.
              </p>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={signOut}
          className="tap-target mt-5 flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-red-50 text-sm font-bold text-red-500 ring-1 ring-red-100"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </div>
      <BottomNav active="settings" onNavigate={onNavigate} />
    </section>
  )
}
