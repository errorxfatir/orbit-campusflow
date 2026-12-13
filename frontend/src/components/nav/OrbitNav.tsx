import { useEffect, useRef } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { OrbitSystem } from '@/components/landing/OrbitSystem'
import type { OrbitPage } from '@/config/navigation'
import { playKeyTone } from '@/lib/keySound'
import { cn } from '@/lib/utils'

type OrbitNavProps = {
  open: boolean
  onClose: () => void
  pages: OrbitPage[]
  /** The centre of the orbit: the home page for this side of the app. */
  home: { label: string; to: string }
  caption: string
}

const FOCUSABLE = 'a[href], button:not([disabled])'

/**
 * The only navigation surface. It opens over any page, shows the portal as an
 * orbit, and closes as soon as a page is chosen. On phones the ring has less
 * room, so a plain list of the same pages sits under it.
 *
 * Keyboard and history: the overlay takes focus on open, keeps Tab inside it,
 * gives focus back to the button that opened it, and closes on browser Back.
 */
export function OrbitNav({ open, onClose, pages, home, caption }: OrbitNavProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const pushedRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    panelRef.current?.focus()

    // One extra history entry, so the browser Back button closes the overlay
    // instead of leaving the page.
    history.pushState({ orbitNav: true }, '')
    pushedRef.current = true

    function close() {
      onCloseRef.current()
    }

    /** Close, then drop the entry we added. */
    function closeAndRewind() {
      close()
      if (pushedRef.current) {
        pushedRef.current = false
        history.back()
      }
    }

    function onPopState() {
      // The browser already moved back past our entry.
      if (!pushedRef.current) return
      pushedRef.current = false
      close()
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeAndRewind()
      }
    }

    window.addEventListener('popstate', onPopState)
    window.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      pushedRef.current = false
      const trigger = triggerRef.current
      triggerRef.current = null
      trigger?.focus()
    }
    // Only the open flag matters: a new `onClose` must not push a second entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Number keys open the page with that label: 1 opens 01, 0 opens the centre.
  useEffect(() => {
    if (!open) return
    function onNumberKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.repeat) return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      if (event.key !== '0' && !/^[1-9]$/.test(event.key)) return
      event.preventDefault()
      playKeyTone(event.key)
      if (event.key === '0') {
        navigate(home.to)
        onClose()
        return
      }
      const page = pages.find((item) => item.no === event.key.padStart(2, '0'))
      if (!page) return
      navigate(page.to)
      onClose()
    }
    window.addEventListener('keydown', onNumberKey)
    return () => window.removeEventListener('keydown', onNumberKey)
  }, [open, pages, navigate, onClose, home.to])

  if (!open) return null

  function goHome() {
    navigate(home.to)
    onClose()
  }

  /** Tab and Shift+Tab stay inside the overlay. */
  function trapTab(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return
    const panel = panelRef.current
    if (!panel) return
    const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (element) => element.getClientRects().length > 0,
    )
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement

    if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    } else if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault()
      last.focus()
    }
  }

  /** Esc, the close button and the browser Back all rewind the history entry. */
  function closeAndRewind() {
    onClose()
    if (pushedRef.current) {
      pushedRef.current = false
      history.back()
    }
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Navigate Orbit"
      tabIndex={-1}
      onKeyDown={trapTab}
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
          onClick={closeAndRewind}
          aria-label="Close navigation"
          className="grid size-9 place-items-center rounded-full text-lavender ring-1 ring-line transition outline-none hover:bg-carbon/[0.06] hover:text-ice focus-visible:ring-2 focus-visible:ring-neon"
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
            Drag the sphere · Pick a page
            <span className="hidden sm:inline"> · Press a number to open its page</span>
            <span className="hidden sm:inline"> · Esc to close</span>
          </p>

          {/* Phones cannot fit eight labels around the sphere, so list them here. */}
          <div className="mt-6 border-t border-line pt-3 sm:hidden">
            <ul className="grid grid-cols-2 gap-x-5">
              <li>
                <Link
                  to={home.to}
                  onClick={onClose}
                  aria-current={pathname === home.to ? 'page' : undefined}
                  className={cn(
                    'flex items-baseline gap-2 border-b border-line py-2.5 text-[0.8125rem] transition-colors',
                    pathname === home.to ? 'text-neon' : 'text-ice',
                  )}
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
                    <span
                      className={cn(
                        'font-mono text-[0.5rem]',
                        pathname === page.to ? 'text-neon' : 'text-lavender-dim',
                      )}
                    >
                      {page.no}
                    </span>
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
