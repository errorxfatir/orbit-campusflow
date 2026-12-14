import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

export type Prefs = {
  reduceMotion: boolean
  emailNotices: boolean
  examReminders: boolean
  compactLists: boolean
  volume: number
  /** A short note for each page number key. */
  navSound: boolean
  /** The desktop side menu is open, not reduced to a rail. */
  sidebarOpen: boolean
  /** The Orbit button and its full-screen navigator are shown in the header. */
  orbitNav: boolean
}

const KEY = 'orbit.prefs.v1'
const THEME_KEY = 'orbit.theme'
/** Fired on this tab when the theme changes, so every toggle stays in step. */
export const THEME_EVENT = 'orbit:theme'

export const defaultPrefs: Prefs = {
  reduceMotion: false,
  emailNotices: true,
  examReminders: true,
  compactLists: false,
  volume: 0.65,
  navSound: true,
  sidebarOpen: true,
  orbitNav: true,
}

/** Fired on this tab when a preference changes, so every switch stays in step. */
export const PREFS_EVENT = 'orbit:prefs'

export function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultPrefs
    return { ...defaultPrefs, ...(JSON.parse(raw) as Partial<Prefs>) }
  } catch {
    return defaultPrefs
  }
}

export function writePrefs(next: Prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private mode or a full quota: keep the app usable, just do not persist.
  }
  window.dispatchEvent(new Event(PREFS_EVENT))
}

export function readTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {
    // Storage can be blocked; the default is fine.
  }
  return 'system'
}

/** Preferences with localStorage persistence. */
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs)

  useEffect(() => {
    writePrefs(prefs)
  }, [prefs])

  // Another toggle, the sidebar or another tab may change the same file.
  useEffect(() => {
    function sync() {
      setPrefs((current) => {
        const next = readPrefs()
        return JSON.stringify(next) === JSON.stringify(current) ? current : next
      })
    }
    window.addEventListener(PREFS_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(PREFS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function update<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    setPrefs((current) => ({ ...current, [key]: value }))
  }

  return { prefs, update }
}

/** Apply the motion preference to the document, so CSS can react to it. */
export function applyMotionPref() {
  const root = document.documentElement
  root.classList.toggle('reduce-motion', readPrefs().reduceMotion)
}

/** Resolve "system" against the operating system setting. */
export function resolvedTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

/**
 * Paint the chosen theme and keep the browser chrome in step.
 * `animate` cross-fades the colours; pass it only for a user action, never for
 * the first paint.
 */
export function applyTheme(mode: ThemeMode, { animate = false }: { animate?: boolean } = {}) {
  const root = document.documentElement
  const resolved = resolvedTheme(mode)
  const changed = root.dataset.theme !== resolved
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const reduceMotion = root.classList.contains('reduce-motion')

  if (changed && animate && !calm && !reduceMotion) {
    root.classList.add('theme-switching')
    window.setTimeout(() => root.classList.remove('theme-switching'), 420)
  }

  root.dataset.theme = resolved
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#14130F' : '#EFEAE0')
}

/** Save a theme choice, paint it and tell every mounted toggle. */
export function setTheme(mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_KEY, mode)
  } catch {
    // Not saved, but the page still changes for this visit.
  }
  applyTheme(mode, { animate: true })
  window.dispatchEvent(new Event(THEME_EVENT))
}

/** Current theme choice plus the resolved colour scheme. */
export function useThemeMode() {
  const [mode, setModeState] = useState<ThemeMode>(readTheme)
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => resolvedTheme(readTheme()))

  useEffect(() => {
    const sync = () => {
      const next = readTheme()
      setModeState(next)
      setResolved(resolvedTheme(next))
    }

    // A system change only matters while the choice is "system".
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (readTheme() !== 'system') return
      applyTheme('system', { animate: true })
      setResolved(resolvedTheme('system'))
    }

    window.addEventListener(THEME_EVENT, sync)
    window.addEventListener('storage', sync)
    media.addEventListener('change', onSystemChange)
    return () => {
      window.removeEventListener(THEME_EVENT, sync)
      window.removeEventListener('storage', sync)
      media.removeEventListener('change', onSystemChange)
    }
  }, [])

  return { mode, resolved, setMode: useCallback((next: ThemeMode) => setTheme(next), []) }
}
