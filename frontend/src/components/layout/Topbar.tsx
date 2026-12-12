import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ProfileMenu } from '@/components/layout/ProfileMenu'

/** Desktop toolbar: global search with a Ctrl/Cmd + K shortcut, alerts, profile. */
export function Topbar() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-30 hidden px-6 pb-4 pt-6 lg:block xl:px-8">
      <div className="pointer-events-none absolute inset-0 -bottom-6 bg-gradient-to-b from-void via-void/85 to-transparent" />
      <div className="relative flex items-center gap-4">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            const term = query.trim()
            if (term) navigate(`/search?q=${encodeURIComponent(term)}`)
          }}
          className="relative min-w-0 max-w-[32rem] flex-1"
        >
          <label htmlFor="global-search" className="sr-only">
            Search Orbit
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-lavender-dim" />
          <input
            ref={inputRef}
            id="global-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses, grades, people…"
            className="h-11 w-full rounded-full border border-line bg-ink/60 pl-11 pr-24 text-[0.8125rem] text-ice outline-none backdrop-blur-xl transition placeholder:text-lavender-dim focus:border-neon/50 focus:bg-ink/80 focus:ring-2 focus:ring-neon/25"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-line bg-white/[0.05] px-1.5 py-1 text-[0.625rem] font-medium text-lavender-dim xl:flex">
            Ctrl + K
          </kbd>
        </form>

        <div className="ml-auto">
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
