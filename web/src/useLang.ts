import { useEffect, useState } from 'react'
import type { Lang } from './texts'

function initialLang(): Lang {
  const saved = localStorage.getItem('lang')
  if (saved === 'fr' || saved === 'en') return saved
  return navigator.language.startsWith('fr') ? 'fr' : 'en'
}

/** Follows the browser language until one is chosen. */
export function useLang() {
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const toggle = () => {
    const next = lang === 'fr' ? 'en' : 'fr'
    localStorage.setItem('lang', next)
    setLang(next)
  }

  return { lang, toggle }
}
