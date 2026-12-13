import { Moon, Sun } from 'lucide-react'
import { useThemeMode } from '@/lib/prefs'
import { cn } from '@/lib/utils'

type ThemeToggleProps = {
  className?: string
  /** "paper" matches the landing page, which has its own light palette. */
  tone?: 'app' | 'paper'
  /** Adds a text label next to the icon. */
  showLabel?: boolean
}

/**
 * One press switches the app between the paper and midnight themes. The icons
 * cross-fade, and `applyTheme` cross-fades the page colours.
 */
export function ThemeToggle({ className, tone = 'app', showLabel = false }: ThemeToggleProps) {
  const { resolved, setMode } = useThemeMode()
  const next = resolved === 'dark' ? 'light' : 'dark'
  const label = resolved === 'dark' ? 'Switch to the paper theme' : 'Switch to the midnight theme'

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 items-center gap-2 rounded-full px-2.5 transition',
        tone === 'app'
          ? 'text-lavender ring-1 ring-line hover:bg-carbon/[0.06] hover:text-ice'
          : 'text-[var(--lp-ink-soft)] ring-1 ring-[var(--lp-rule)] hover:text-[var(--lp-ink)]',
        className,
      )}
    >
      <span className="relative grid size-4 place-items-center">
        <Sun
          aria-hidden="true"
          className={cn(
            'absolute size-4 transition duration-500 ease-out',
            resolved === 'dark'
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-50 opacity-0',
          )}
        />
        <Moon
          aria-hidden="true"
          className={cn(
            'absolute size-4 transition duration-500 ease-out',
            resolved === 'dark'
              ? '-rotate-90 scale-50 opacity-0'
              : 'rotate-0 scale-100 opacity-100',
          )}
        />
      </span>
      {showLabel ? (
        <span className="hidden text-[0.6875rem] font-medium sm:inline">
          {resolved === 'dark' ? 'Paper' : 'Midnight'}
        </span>
      ) : null}
    </button>
  )
}
