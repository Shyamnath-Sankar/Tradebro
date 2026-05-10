import { useCallback, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import AnalysisScreen from './screens/AnalysisScreen'
import AuthScreen from './screens/AuthScreen'
import WatchlistScreen from './screens/WatchlistScreen'
import HomeScreen from './screens/HomeScreen'
import NewsScreen from './screens/NewsScreen'
import ScanScreen from './screens/ScanScreen'
import SettingsScreen from './screens/SettingsScreen'
import SplashScreen from './screens/SplashScreen'
import useAuth from './hooks/useAuth'
import useTheme from './hooks/useTheme'

import { saveAnalysis } from './services/storage'

export default function App() {
  const { user, loading: authLoading, error: authError, signIn, signOut } = useAuth()
  const { isDark } = useTheme()
  const [currentScreen, setCurrentScreen] = useState('splash')
  const [currentAnalysis, setCurrentAnalysis] = useState(null)
  const [navigationHistory, setNavigationHistory] = useState([])

  // Handle Android hardware back button
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const listener = CapApp.addListener('backButton', ({ canGoBack }) => {
      // If we're on a root screen (home, auth, splash), let Android handle exit
      const rootScreens = ['home', 'auth', 'splash']
      if (rootScreens.includes(currentScreen)) {
        CapApp.exitApp()
        return
      }
      // Otherwise navigate back within the app
      goBack()
    })

    return () => {
      listener.then((l) => l.remove())
    }
  }, [currentScreen])

  useEffect(() => {
    if (!authLoading && user) {
      setCurrentScreen('home')
      setNavigationHistory([])
    }
  }, [authLoading, user])

  // Dynamically update status bar per screen
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const applyStatusBar = async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: false })
        await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light })

        let color = '#FFFFFF'
        if (isDark) {
          const surfaceScreens = ['settings', 'analysis', 'scan', 'splash']
          color = surfaceScreens.includes(currentScreen) ? '#121826' : '#090C14'
        }
        await StatusBar.setBackgroundColor({ color })
      } catch (err) {
        console.error('Failed to set status bar:', err)
      }
    }
    
    applyStatusBar()
  }, [currentScreen, isDark])

  const navigate = useCallback((screen) => {
    const validScreens = ['home', 'scan', 'analysis', 'watchlist', 'news', 'settings']
    if (validScreens.includes(screen)) {
      setNavigationHistory((history) => (screen === currentScreen ? history : [...history, currentScreen]))
      setCurrentScreen(screen)
    }
  }, [currentScreen])

  const goBack = useCallback(() => {
    setNavigationHistory((history) => {
      const next = [...history]
      const previous = next.pop() || 'home'
      setCurrentScreen(previous)
      return next
    })
  }, [])

  function handleOpenAnalysis(analysis) {
    setCurrentAnalysis(analysis)
    navigate('analysis')
  }

  async function handleAnalysisComplete(analysis) {
    // Auto-save analysis to storage so it shows up in recent scans
    const saved = await saveAnalysis({
      ...analysis,
      timestamp: new Date().toISOString(),
      time: 'Just now',
      isWatchlisted: false,
    })
    setCurrentAnalysis(saved)
    navigate('analysis')
  }

  async function handleSignOut() {
    await signOut()
    setNavigationHistory([])
    setCurrentScreen('auth')
  }

  function renderScreen() {
    if (currentScreen === 'splash') {
      return <SplashScreen onComplete={() => setCurrentScreen(user ? 'home' : 'auth')} />
    }
    if (currentScreen === 'auth') {
      return <AuthScreen signIn={signIn} authError={authError} onAuthSuccess={() => setCurrentScreen('home')} />
    }
    if (currentScreen === 'scan') {
      return <ScanScreen onBack={goBack} onAnalysisComplete={handleAnalysisComplete} />
    }
    if (currentScreen === 'analysis') {
      return <AnalysisScreen analysis={currentAnalysis} onBack={goBack} onNavigate={navigate} />
    }
    if (currentScreen === 'watchlist') {
      return <WatchlistScreen onNavigate={navigate} onOpenAnalysis={handleOpenAnalysis} />
    }
    if (currentScreen === 'news') {
      return <NewsScreen onNavigate={navigate} />
    }
    if (currentScreen === 'settings') {
      return <SettingsScreen user={user} onNavigate={navigate} signOut={handleSignOut} />
    }
    return <HomeScreen user={user} onNavigate={navigate} onOpenAnalysis={handleOpenAnalysis} />
  }

  return (
    <main className="app-shell">
      <div className="mobile-frame">{renderScreen()}</div>
    </main>
  )
}
