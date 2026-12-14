import { useEffect, useState } from 'react'

const STORAGE_KEY = 'justine-theme'

function readTheme() {
  if (typeof document === 'undefined') return 'dark'
  const stored = document.documentElement.dataset.theme
  return stored === 'light' ? 'light' : 'dark'
}

/** Dark studio theme by default; persists the warm-cream alternative. */
export default function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B1120' : '#FAF8F5')
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  return { theme, toggleTheme }
}
