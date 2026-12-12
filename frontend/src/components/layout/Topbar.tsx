import { useEffect } from 'react'
import { Search } from 'lucide-react'
import { ProfileMenu } from '@/components/layout/ProfileMenu'

function openSearch() {
  window.dispatchEvent(new Event('orbit:open-search'))
}

/** Desktop toolbar: global search with a Ctrl/Cmd + K shortcut, alerts, profile. */
export function Topbar() {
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
      <div className="relative flex items-center gap-4">
        <div className="relative min-w-0 max-w-[32rem] flex-1">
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
            className="h-11 w-full cursor-pointer rounded-full border border-line bg-ink/60 pl-11 pr-24 text-[0.8125rem] text-ice outline-none backdrop-blur-xl transition placeholder:text-lavender-dim hover:border-line-strong focus:border-neon/50 focus:bg-ink/80 focus:ring-2 focus:ring-neon/25"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-line bg-white/[0.05] px-1.5 py-1 text-[0.625rem] font-medium text-lavender-dim xl:flex">
            Ctrl + K
          </kbd>
        </div>

        <div className="ml-auto">
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
