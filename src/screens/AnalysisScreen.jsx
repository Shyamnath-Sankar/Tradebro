import { useState, useRef, useEffect } from 'react'
import { Bookmark, BookmarkCheck, ChevronLeft, Share2, Star, MessageSquare, X, Send, Bot } from 'lucide-react'
import { Share } from '@capacitor/share'
import { updateAnalysis } from '../services/storage'
import { askAiChat } from '../services/ai'

function trendClass(trend) {
  if (trend === 'BEARISH') return 'bg-bearish/10 text-bearish'
  if (trend === 'NEUTRAL' || trend === 'SIDEWAYS') return 'bg-neutral/15 text-neutral'
  return 'bg-bullish/15 text-bullish'
}

function Row({ label, value, tone = 'text-main' }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="font-semibold text-muted">{label}</span>
      <span className={`font-black ${tone}`}>{value}</span>
    </div>
  )
}

function confidenceWidth(confidence) {
  if (confidence >= 85) return 'w-[88%]'
  if (confidence >= 75) return 'w-[78%]'
  if (confidence >= 65) return 'w-[68%]'
  if (confidence >= 55) return 'w-[58%]'
  return 'w-[48%]'
}

export default function AnalysisScreen({ analysis, onBack, onNavigate }) {
  const data = analysis || {}
  const [bookmarked, setBookmarked] = useState(data.isWatchlisted || false)
  const [showChat, setShowChat] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    if (showChat) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chatHistory, showChat])

  async function handleSendChat(e) {
    e?.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    const userMessage = chatInput.trim()
    setChatInput('')
    const newHistory = [...chatHistory, { role: 'user', content: userMessage }]
    setChatHistory(newHistory)
    setChatLoading(true)
    
    try {
      const aiResponse = await askAiChat(data, newHistory)
      setChatHistory([...newHistory, { role: 'assistant', content: aiResponse }])
    } catch (err) {
      setChatHistory([...newHistory, { role: 'assistant', content: 'Sorry, I am unable to connect to the AI right now.' }])
    } finally {
      setChatLoading(false)
    }
  }

  async function handleShare() {
    await Share.share({
      title: 'tradebro Analysis',
      text: `${data.symbol}: ${data.trend} with ${data.confidence}% confidence. ${data.summary}`,
    })
  }

  async function handleSave() {
    const nextState = !bookmarked
    if (data.id) {
      await updateAnalysis(data.id, { isWatchlisted: nextState })
    }
    setBookmarked(nextState)
  }

  return (
    <section className="screen-enter-right h-full bg-surface">
      <div className="screen-scroll px-5 pb-8 pt-5">
        <header className="flex items-center justify-between">
          <button type="button" onClick={onBack} className="tap-target rounded-full p-2 text-main"><ChevronLeft className="h-6 w-6" /></button>
          <h1 className="text-sm font-black text-main">Analysis Result</h1>
          <button type="button" onClick={handleShare} className="tap-target rounded-full p-2 text-main"><Share2 className="h-5 w-5" /></button>
        </header>

        <article className="card-mount mt-6 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-border">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-black text-main">{data.symbol || 'NIFTY 50'} <span className="text-sm font-bold text-muted">({data.exchange || 'NSE'})</span></h2>
              <p className="mt-1 text-xs font-medium text-muted">May 12, 2024 - 10:30 AM</p>
            </div>
            <span className={`rounded-lg px-3 py-1 text-[10px] font-black ${trendClass(data.trend)}`}>{data.trend}</span>
          </div>
          {data.image && <img src={data.image} alt="Analyzed chart" className="mt-4 aspect-video w-full rounded-2xl object-cover" />}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-black text-main">Confidence</span>
            <span className="text-sm font-black text-main">{data.confidence}%</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-[#edf2fb] dark:bg-elevated">
            <div className={`h-full rounded-full ${confidenceWidth(data.confidence)} ${data.trend === 'BEARISH' ? 'bg-bearish' : 'bg-bullish'}`} />
          </div>
          <div className="mt-5 flex items-center gap-3">
            <button type="button" onClick={handleSave} className="tap-target flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface py-2.5 text-xs font-bold text-main ring-1 ring-border shadow-sm">
              {bookmarked ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4 text-muted" />}
              {bookmarked ? 'Watchlisted' : 'Watchlist'}
            </button>
            <button type="button" onClick={() => setShowChat(true)} className="tap-target flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary/10 py-2.5 text-xs font-bold text-primary ring-1 ring-primary/20 shadow-sm">
              <MessageSquare className="h-4 w-4" />
              Ask AI
            </button>
          </div>
        </article>

        <article className="mt-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-border">
          <h2 className="font-black text-main">AI Summary</h2>
          <p className="mt-3 text-sm leading-6 text-[#4d5a73]">{data.summary} {data.strategy}</p>
        </article>

        <article className="mt-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-border">
          <h2 className="font-black text-main">Key Levels</h2>
          <div className="mt-4 space-y-3">
            {data.resistance_levels?.map((level, index) => <Row key={`r-${index}`} label={`Resistance ${index + 1}`} value={level.price} tone="text-bearish" />)}
            {data.support_levels?.map((level, index) => <Row key={`s-${index}`} label={`Support ${index + 1}`} value={level.price} tone="text-bullish" />)}
            {(!data.resistance_levels?.length && !data.support_levels?.length) && <p className="text-sm text-muted">No key levels detected.</p>}
          </div>
        </article>

        <article className="mt-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-border">
          <h2 className="font-black text-main">Indicators</h2>
          <div className="mt-4 space-y-3">
            <Row label="RSI" value={`${data.indicators?.rsi?.value || ''} ${data.indicators?.rsi?.signal || 'N/A'}`} tone="text-bullish" />
            <Row label="MACD" value={data.indicators?.macd?.signal || 'N/A'} tone="text-bullish" />
            <Row label="Volume" value={data.indicators?.volume?.signal || 'N/A'} tone="text-bullish" />
            <Row label="Moving Average" value={data.indicators?.moving_averages?.signal || 'N/A'} tone="text-bullish" />
          </div>
        </article>

        <article className="mt-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-border">
          <h2 className="font-black text-main">AI Recommendation</h2>
          <p className="mt-3 text-sm leading-6 text-[#4d5a73]">Consider entries around {data.entry_zone}, target {data.target}, and stop loss near {data.stop_loss}. Risk reward: {data.risk_reward}.</p>
        </article>

        <div className="mt-6">
          <button type="button" onClick={() => onNavigate('scan')} className="tap-target flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-black text-white shadow-glow">
            <Star className="h-5 w-5" />
            New Analysis
          </button>
        </div>
      </div>

      {showChat && (
        <div className="absolute inset-0 z-50 flex flex-col bg-surface animate-in slide-in-from-bottom-4 duration-200">
          <header className="flex items-center justify-between px-5 py-4 border-b border-border shadow-sm" style={{ paddingTop: 'calc(var(--safe-top) + 16px)' }}>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-black text-main">AI Assistant</h2>
                <p className="text-[10px] font-bold text-primary">{data.symbol || 'Analysis'}</p>
              </div>
            </div>
            <button onClick={() => setShowChat(false)} className="tap-target rounded-full p-2 text-muted">
              <X className="h-5 w-5" />
            </button>
          </header>
          
          <div className="flex-1 overflow-y-auto p-5 pb-2">
            {chatHistory.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MessageSquare className="h-10 w-10 text-dim mb-3 opacity-50" />
                <p className="text-sm font-medium text-muted">Ask me anything about this chart.</p>
                <p className="mt-1 text-[11px] text-dim max-w-[250px]">I have full access to the indicators, support/resistance levels, and SMC data for this specific analysis.</p>
              </div>
            )}
            <div className="space-y-4">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user' ? 'bg-primary text-white rounded-br-sm' : 'bg-elevated text-main rounded-bl-sm ring-1 ring-border shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-elevated px-4 py-4 ring-1 ring-border shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                      <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.2s]" />
                      <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} className="h-2" />
            </div>
          </div>
          
          <div className="border-t border-border bg-surface px-4 py-3" style={{ paddingBottom: 'calc(var(--safe-bottom) + 12px)' }}>
            <form onSubmit={handleSendChat} className="flex items-end gap-2">
              <textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendChat()
                  }
                }}
                placeholder="Ask about levels, entry..."
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl bg-elevated px-4 py-3 text-sm font-medium text-main outline-none ring-1 ring-border placeholder:text-dim focus:ring-primary/50 hide-scrollbar"
                rows="1"
              />
              <button 
                type="submit" 
                disabled={!chatInput.trim() || chatLoading}
                className="tap-target flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-glow disabled:opacity-50 disabled:shadow-none"
              >
                <Send className="h-4 w-4 ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
