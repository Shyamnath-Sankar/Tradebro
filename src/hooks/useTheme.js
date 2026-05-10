import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { getSettings, saveSettings } from '../services/storage'

export default function useTheme() {
  const [theme, setTheme] = useState('light')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    getSettings().then((settings) => {
      if (settings.theme) setTheme(settings.theme)
    })
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    function applyTheme() {
      const dark = theme === 'dark' || (theme === 'system' && mediaQuery.matches)
      setIsDark(dark)
      
      const root = document.documentElement
      if (dark) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }

      // Update native meta theme-color for browser chrome
      const metaTheme = document.querySelector('meta[name="theme-color"]')
      if (metaTheme) {
        metaTheme.setAttribute('content', dark ? '#090c14' : '#ffffff')
      }

    }

    applyTheme()
    
    if (theme === 'system') {
      mediaQuery.addEventListener('change', applyTheme)
      return () => mediaQuery.removeEventListener('change', applyTheme)
    }
  }, [theme])

  const toggleTheme = async () => {
    const nextTheme = isDark ? 'light' : 'dark'
    setTheme(nextTheme)
    await saveSettings({ theme: nextTheme })
  }

  return { theme, isDark, toggleTheme }
}
