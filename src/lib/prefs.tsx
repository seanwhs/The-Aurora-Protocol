import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type TextSize = 'normal' | 'large' | 'xlarge'
export type Contrast = 'normal' | 'high'
export type Theme = 'system' | 'light' | 'dark'
interface Prefs { textSize: TextSize; contrast: Contrast; theme: Theme }
interface Ctx extends Prefs {
  resolvedTheme: 'light' | 'dark'
  setTextSize: (s: TextSize) => void
  setContrast: (c: Contrast) => void
  setTheme: (t: Theme) => void
}

const KEY = 'aurora:prefs'
const PrefsContext = createContext<Ctx | null>(null)

function load(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { textSize: p.textSize ?? 'normal', contrast: p.contrast ?? 'normal', theme: p.theme ?? 'system' }
  } catch {
    return { textSize: 'normal', contrast: 'normal', theme: 'system' }
  }
}
const systemDark = () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(load)
  const [sysDark, setSysDark] = useState(systemDark)
  useEffect(() => {
    const m = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSysDark(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  const resolvedTheme: 'light' | 'dark' = prefs.theme === 'system' ? (sysDark ? 'dark' : 'light') : prefs.theme
  useEffect(() => {
    const d = document.documentElement
    d.dataset.textSize = prefs.textSize
    d.dataset.contrast = prefs.contrast
    d.dataset.theme = resolvedTheme
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* private mode */ }
  }, [prefs, resolvedTheme])
  const setTextSize = useCallback((textSize: TextSize) => setPrefs((p) => ({ ...p, textSize })), [])
  const setContrast = useCallback((contrast: Contrast) => setPrefs((p) => ({ ...p, contrast })), [])
  const setTheme = useCallback((theme: Theme) => setPrefs((p) => ({ ...p, theme })), [])
  const value = useMemo(() => ({ ...prefs, resolvedTheme, setTextSize, setContrast, setTheme }), [prefs, resolvedTheme, setTextSize, setContrast, setTheme])
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const c = useContext(PrefsContext)
  if (!c) throw new Error('usePrefs must be used inside PrefsProvider')
  return c
}
