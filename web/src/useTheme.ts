import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const system = window.matchMedia('(prefers-color-scheme: dark)')

/** Follows the system until a theme is chosen. index.html applies the saved choice before the first paint. */
export function useTheme() {
  const [chosen, setChosen] = useState(document.documentElement.dataset.theme as Theme | undefined)
  const [systemDark, setSystemDark] = useState(system.matches)

  useEffect(() => {
    const update = () => setSystemDark(system.matches)
    system.addEventListener('change', update)
    return () => system.removeEventListener('change', update)
  }, [])

  const theme: Theme = chosen ?? (systemDark ? 'dark' : 'light')

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem('theme', next)
    setChosen(next)
  }

  return { theme, toggle }
}
