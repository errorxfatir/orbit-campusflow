import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { OrbitSystem } from '@/components/landing/OrbitSystem'
import type { OrbitPage } from '@/config/navigation'
import { cn } from '@/lib/utils'

type OrbitNavProps = {
  open: boolean
  onClose: () => void
  pages: OrbitPage[]
  /** The centre of the orbit: the home page for this side of the app. */
  home: { label: string; to: string }
  caption: string
}

/**
 * The only navigation surface. It opens over any page, shows the portal as an
 * orbit, and closes as soon as a page is chosen. On phones the ring has less
 * room, so a plain list of the same pages sits under it.
 */
export function OrbitNav({ open, onClose, pages, home, caption }: OrbitNavProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  function goHome() {
    navigate(home.to)
    onClose()
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Navigate Orbit"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-void outline-none"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3 sm:px-6">
        <div>
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-lavender-dim">
            {caption}
          </p>
          <p className="font-display text-lg text-ice">Choose a page</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="grid size-9 place-items-center rounded-full text-lavender ring-1 ring-line transition outline-none hover:bg-carbon/[0.06] hover:text-ice focus-visible:ring-2 focus-visible:ring-line-strong"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[46rem] flex-col justify-center px-4 py-6 sm:px-6 sm:py-8">
          <OrbitSystem
            variant="card"
            linked
            pages={pages}
            currentPath={pathname}
            onPick={onClose}
            onEnter={goHome}
            kicker="Orbit"
            title={home.label}
            fieldClassName="sm:max-w-[34rem]"
            className="mx-auto w-full"
          />

          <p className="mt-5 text-center font-mono text-[0.5rem] uppercase tracking-[0.12em] text-lavender-dim">
            Drag the sphere to turn the rings · Pick a page
            <span className="hidden sm:inline"> · Esc to close</span>
          </p>

          {/* Phones cannot fit eight labels around the sphere, so list them here. */}
          <div className="mt-6 border-t border-line pt-3 sm:hidden">
            <ul className="grid grid-cols-2 gap-x-5">
              <li>
                <Link
                  to={home.to}
                  onClick={onClose}
                  className="flex items-baseline gap-2 border-b border-line py-2.5 text-[0.8125rem] text-ice"
                >
                  <span className="font-mono text-[0.5rem] uppercase tracking-wide text-lavender-dim">
                    00
                  </span>
                  {home.label}
                </Link>
              </li>
              {pages.map((page) => (
                <li key={page.to}>
                  <Link
                    to={page.to}
                    onClick={onClose}
                    aria-current={pathname === page.to ? 'page' : undefined}
                    className={cn(
                      'flex items-baseline gap-2 border-b border-line py-2.5 text-[0.8125rem] transition-colors',
                      pathname === page.to ? 'text-neon' : 'text-ice',
                    )}
                  >
                    <span className={cn('font-mono text-[0.5rem]', pathname === page.to ? 'text-neon' : 'text-lavender-dim')}>{page.no}</span>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
