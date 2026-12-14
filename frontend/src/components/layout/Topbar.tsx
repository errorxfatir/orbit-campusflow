import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Orbit, Search } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { ProfileMenu } from '@/components/layout/ProfileMenu'
import { ShortcutSheet } from '@/components/nav/ShortcutSheet'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { studentShortcuts } from '@/config/navigation'
import { usePrefs } from '@/lib/prefs'

function openSearch() {
  window.dispatchEvent(new Event('orbit:open-search'))
}

/** Desktop toolbar: the orbit navigator, global search, alerts and profile. */
export function Topbar({ onOpenNav }: { onOpenNav: () => void }) {
  const { prefs } = usePrefs()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-30 hidden px-6 pb-4 pt-6 lg:block xl:px-8">
      <div className="pointer-events-none absolute inset-0 -bottom-6 bg-gradient-to-b from-void via-void/85 to-transparent" />
      <div className="relative flex items-center gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Orbit home">
          <OrbitMark className="size-8" />
          <span className="font-display text-xl tracking-[0.16em] text-ice">ORBIT</span>
        </Link>

        {prefs.orbitNav ? (
          <>
            <button
              type="button"
              onClick={onOpenNav}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-carbon px-4 text-[0.8125rem] font-medium text-paper transition hover:bg-neon"
            >
              <Orbit className="size-4" />
              Orbit
            </button>

            <ShortcutSheet shortcuts={studentShortcuts} />
          </>
        ) : null}

        <div className="relative ml-2 min-w-0 max-w-[32rem] flex-1">
          <label htmlFor="global-search" className="sr-only">
            Search Orbit
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-lavender-dim" />
          <input
            id="global-search"
            readOnly
            onFocus={openSearch}
            onClick={openSearch}
            placeholder="Search courses, notes, pages…"
            aria-label="Open search"
            className="h-11 w-full cursor-pointer rounded-control border border-line bg-ink pl-11 pr-24 text-[0.8125rem] text-ice outline-none transition placeholder:text-lavender-dim hover:border-line-strong focus:border-ice/40"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-line bg-carbon/[0.04] px-1.5 py-1 font-mono text-[0.5625rem] uppercase tracking-wide text-lavender-dim xl:flex">
            Ctrl + K
          </kbd>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
