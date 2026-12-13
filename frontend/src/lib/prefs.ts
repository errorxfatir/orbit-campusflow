import { useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

export type Prefs = {
  theme: ThemeMode
  reduceMotion: boolean
  emailNotices: boolean
  examReminders: boolean
  compactLists: boolean
  volume: number
}

const KEY = 'orbit.prefs.v1'

export const defaultPrefs: Prefs = {
  theme: 'system',
  reduceMotion: false,
  emailNotices: true,
  examReminders: true,
  compactLists: false,
  volume: 0.65,
}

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
}

/** Preferences with localStorage persistence. */
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs)

  useEffect(() => {
    writePrefs(prefs)
  }, [prefs])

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

/** Paint the chosen theme and keep the browser chrome in step. */
export function applyTheme(mode: ThemeMode) {
  const resolved = resolvedTheme(mode)
  document.documentElement.dataset.theme = resolved
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#14130F' : '#EFEAE0')
}
