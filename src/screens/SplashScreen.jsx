import { useEffect, useState } from 'react'
import CandlestickLogo from '../components/CandlestickLogo'

export default function SplashScreen({ onComplete }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), 2600)
    const completeTimer = setTimeout(onComplete, 3000)
    return () => {
      clearTimeout(exitTimer)
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <section className={`soft-wave gradient-spotlight relative flex h-full flex-col overflow-hidden px-7 pt-2 ${exiting ? 'splash-exit' : ''}`}>
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-14">
        <div className="splash-logo mb-7 flex h-32 w-32 items-center justify-center rounded-full bg-surface/75 shadow-[0_20px_60px_rgba(22,119,255,0.22)] backdrop-blur-xl">
          <CandlestickLogo className="text-primary" size={86} />
        </div>
        <h1 className="splash-name text-center text-[32px] font-black tracking-tight text-main">tradebro</h1>
        <p className="splash-tagline mt-3 text-center text-sm font-medium text-muted">Markets. Analyzed. Instantly.</p>
        <div className="splash-loader mt-9 flex w-full max-w-[300px] items-center gap-4">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#dbe7fb]">
            <div className="splash-fill relative h-full rounded-full bg-primary shadow-glow" />
          </div>
          <span className="text-xs font-black text-main">78%</span>
        </div>
      </div>
      <p className="relative z-10 mb-9 text-center text-[11px] font-semibold text-[#7f8ba3]">Powered by tradebro AI</p>
    </section>
  )
}
