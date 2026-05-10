import { useEffect, useState } from 'react'
import { Camera, Check, ChevronLeft, CircleHelp, ImagePlus, Sparkles, X } from 'lucide-react'
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera'
import { analyzeChart } from '../services/ai'
import Spinner from '../components/Spinner'

const progressMessages = ['Reading chart structure...', 'Detecting patterns...', 'Mapping key levels...', 'Building trade plan...']

export default function ScanScreen({ onBack, onAnalysisComplete }) {
  const [image, setImage] = useState('')
  const [base64, setBase64] = useState('')
  const [loading, setLoading] = useState(false)
  const [progressIndex, setProgressIndex] = useState(0)
  const [error, setError] = useState('')
  const [permissionDenied, setPermissionDenied] = useState(false)

  useEffect(() => {
    if (!loading) return undefined
    const timer = setInterval(() => setProgressIndex((index) => (index + 1) % progressMessages.length), 1500)
    return () => clearInterval(timer)
  }, [loading])

  async function pickImage(source) {
    setError('')
    setPermissionDenied(false)
    try {
      const photo = await CapacitorCamera.getPhoto({
        quality: 92,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source,
      })
      const nextBase64 = photo.base64String || ''
      setBase64(nextBase64)
      setImage(`data:image/${photo.format || 'jpeg'};base64,${nextBase64}`)
    } catch (err) {
      const message = err.message || 'Unable to access camera or gallery.'
      if (message.toLowerCase().includes('permission')) setPermissionDenied(true)
      setError(message)
    }
  }

  async function handleAnalyze() {
    if (!base64) return
    setLoading(true)
    setError('')
    setProgressIndex(0)
    const result = await analyzeChart(base64, 'Full Analysis')
    setLoading(false)
    if (!result.ok) {
      setError(result.error.message)
      return
    }
    onAnalysisComplete({ ...result.data, image, analysisType: 'Full Analysis' })
  }

  return (
    <section className="screen-enter-right relative h-full overflow-hidden bg-surface">
      {loading && <div className="absolute inset-0 z-30 bg-surface/70 backdrop-blur-md" />}
      <div className="screen-scroll relative px-5 pb-8 pt-5">
        <header className="flex items-center justify-between">
          <button type="button" onClick={onBack} className="tap-target rounded-full p-2 text-main">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <h1 className="text-sm font-black text-main">Analyze Chart</h1>
          <button type="button" className="tap-target rounded-full p-2 text-main">
            <CircleHelp className="h-5 w-5" />
          </button>
        </header>

        <section className="mt-14">
          {image ? (
            <div className="card-mount relative overflow-hidden rounded-[28px] bg-surface shadow-card ring-1 ring-[#d7e5fb]">
              <img src={image} alt="Selected chart" className="h-[360px] w-full object-cover" />
              <button type="button" onClick={() => { setImage(''); setBase64('') }} className="tap-target absolute right-3 top-3 rounded-full bg-surface/90 p-2 text-main shadow-card">
                <X className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="rounded-[28px] border-2 border-dashed border-primary/70 bg-surface/55 px-5 py-20 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.75)]">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                <Camera className="h-12 w-12" />
              </div>
              <button type="button" onClick={() => pickImage(CameraSource.Camera)} className="tap-target mt-8 text-lg font-black text-main">Tap to take photo</button>
              <p className="mt-5 text-sm font-medium text-muted">or</p>
              <button type="button" onClick={() => pickImage(CameraSource.Photos)} className="tap-target mt-5 text-base font-black text-primary">Import from gallery</button>
            </div>
          )}
        </section>

        {permissionDenied && (
          <div className="mt-5 rounded-2xl border border-bearish/20 bg-bearish/5 p-4 text-sm leading-6 text-bearish">
            Camera permission is blocked. Open device settings, allow camera/photos for tradebro, then try again.
          </div>
        )}

        <section className="mt-24 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-border">
          <h2 className="font-black text-main">Tips for best results</h2>
          <div className="mt-5 space-y-4">
            {['Ensure the entire chart is visible', 'Good lighting, avoid glare', 'Include indicator & volume if possible'].map((tip) => (
              <div key={tip} className="flex items-center gap-3 text-sm font-medium text-[#4d5a73]">
                <Check className="h-4 w-4 text-bullish" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </section>

        {error && <p className="mt-4 rounded-2xl border border-bearish/20 bg-bearish/5 p-3 text-sm text-bearish">{error}</p>}

        <button type="button" disabled={!base64 || loading} onClick={handleAnalyze} className="tap-target mt-5 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-primary text-base font-black text-white shadow-glow disabled:bg-[#dbe5f4] disabled:text-dim disabled:shadow-none">
          {loading ? <Spinner /> : <Sparkles className="h-5 w-5" />}
          {loading ? 'Analyzing...' : 'Analyze Chart'}
        </button>
      </div>

      {loading && (
        <div className="absolute inset-x-5 top-1/2 z-40 -translate-y-1/2 rounded-[28px] bg-surface p-6 text-center shadow-card ring-1 ring-border">
          <Spinner className="mx-auto h-9 w-9 text-primary" />
          <p className="mt-4 text-lg font-black text-main">{progressMessages[progressIndex]}</p>
          <p className="mt-2 text-sm text-muted">tradebro AI is preparing the report.</p>
        </div>
      )}
    </section>
  )
}
