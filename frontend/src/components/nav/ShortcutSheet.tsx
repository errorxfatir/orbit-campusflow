import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import type { OrbitPage } from '@/config/navigation'

type ShortcutSheetProps = {
  pages: OrbitPage[]
  home: { label: string; to: string }
  className?: string
}

/**
 * The page numbers, written out. A small button in the header opens the list,
 * so anyone can see which key opens which page without opening the orbit.
 */
export function ShortcutSheet({ pages, home, className }: ShortcutSheetProps) {
  const [open, setOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (sheetRef.current && !sheetRef.current.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const rows = [{ no: '00', label: home.label, to: home.to }, ...pages]
  const topNumber = pages.length

  return (
    <div ref={sheetRef} className={cn('relative shrink-0', className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`Page shortcuts: press 1 to ${topNumber} to open a page`}
        title="Which page does each number open?"
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 font-mono text-[0.625rem] uppercase tracking-[0.1em] transition outline-none',
          open
            ? 'border-carbon bg-carbon text-paper'
            : 'border-line text-lavender-dim hover:border-line-strong hover:text-ice focus-visible:ring-2 focus-visible:ring-neon',
        )}
      >
        <span className={cn('tabular-nums', open ? 'text-paper' : 'text-ice')}>
          1–{topNumber}
        </span>
        <span>to open a page</span>
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-40 mt-2 w-[17rem] overflow-hidden rounded-panel border border-line-strong bg-surface shadow-card">
          <div className="border-b border-line px-3 py-2">
            <p className="font-mono text-[0.5rem] uppercase tracking-[0.16em] text-lavender-dim">
              Page shortcuts
            </p>
            <p className="mt-0.5 text-[0.6875rem] text-lavender">
              Press a number on any page to open it.
            </p>
          </div>
          <ul className="max-h-[65vh] overflow-y-auto py-1">
            {rows.map((row) => {
              const current = pathname === row.to
              return (
                <li key={row.to}>
                  <Link
                    to={row.to}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 px-3 py-1.5 text-[0.75rem] transition-colors',
                      current ? 'text-neon' : 'text-ice hover:bg-carbon/[0.05]',
                    )}
                  >
                    <span
                      className={cn(
                        'w-5 font-mono text-[0.5625rem] tabular-nums',
                        current ? 'text-neon' : 'text-lavender-dim',
                      )}
                    >
                      {row.no}
                    </span>
                    {row.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
