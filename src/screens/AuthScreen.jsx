import { BarChart3, Brain, Camera } from 'lucide-react'
import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import CandlestickLogo from '../components/CandlestickLogo'
import GoogleIcon from '../components/GoogleIcon'
import Spinner from '../components/Spinner'

export default function AuthScreen({ onAuthSuccess, signIn, authError }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isNative = Capacitor.isNativePlatform()

  async function handleSignIn() {
    setLoading(true)
    setError('')
    try {
      const user = await signIn()
      onAuthSuccess(user)
    } catch (err) {
      setError(err.message || 'Google sign in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="soft-wave screen-enter-fade relative flex h-full flex-col overflow-hidden bg-surface px-6 pt-2">
      <svg className="absolute left-0 top-16 h-36 w-full text-primary opacity-25" viewBox="0 0 430 150" aria-hidden="true">
        <path d="M-18 104C34 62 70 80 118 46s78-40 128-2 88 34 198-36" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M-8 132c64-30 96-18 132-50 58-52 91-54 146-20 44 28 92 22 174-32" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
        {[44, 96, 148, 202, 255, 318, 370].map((x, i) => (
          <circle key={x} cx={x} cy={[88, 68, 50, 42, 62, 36, 18][i]} r="3" fill="currentColor" />
        ))}
      </svg>

      <div className="relative z-10 flex flex-1 items-center">
        <div className="glass-card card-mount w-full rounded-[28px] px-7 py-9 shadow-card">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-surface shadow-[0_18px_45px_rgba(22,119,255,0.2)]">
            <CandlestickLogo className="text-primary" size={48} />
          </div>
          <h1 className="text-center text-[26px] font-black leading-tight text-main">Welcome to<br />tradebro</h1>
          <p className="mx-auto mt-4 max-w-[260px] text-center text-sm leading-6 text-muted">
            AI-powered chart analysis for smarter trading decisions
          </p>

          <div className="my-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#dfe7f3]" />
            <span className="text-xs font-semibold text-muted">Sign in to continue</span>
            <span className="h-px flex-1 bg-[#dfe7f3]" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleSignIn}
            className="tap-target flex h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-surface font-black text-main shadow-[0_14px_32px_rgba(32,54,98,0.12)] ring-1 ring-[#e8edf7] disabled:opacity-75"
          >
            {loading ? <Spinner className="h-5 w-5" /> : <GoogleIcon />}
            <span>{loading ? 'Signing in...' : isNative ? 'Continue with Google (In-App)' : 'Continue with Google'}</span>
          </button>

          {(error || authError) && <p className="mt-4 text-center text-xs font-bold text-bearish">{error || authError}</p>}

          {isNative && (
            <p className="mt-3 text-center text-[11px] leading-5 text-[#7f8ba3]">
              Secure native sign-in — your credentials never leave your device.
            </p>
          )}

          <p className="mx-auto mt-6 max-w-[260px] text-center text-[11px] leading-5 text-[#7f8ba3]">
            By continuing you agree to Terms and Privacy Policy
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              [Camera, 'Chart Scan'],
              [Brain, 'AI Analysis'],
              [BarChart3, 'Signals'],
            ].map(([Icon, label]) => (
              <div key={label} className="flex flex-col items-center rounded-2xl bg-surface p-4 text-center shadow-[0_10px_28px_rgba(32,54,98,0.08)] ring-1 ring-border">
                <Icon className="h-6 w-6 text-primary" />
                <span className="mt-3 text-[11px] font-semibold text-[#4d5a73]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
