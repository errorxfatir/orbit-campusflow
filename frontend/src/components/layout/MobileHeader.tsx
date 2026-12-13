import { Link } from 'react-router-dom'
import { Orbit } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useMe } from '@/hooks/useAuth'
import { initialsOf } from '@/lib/format'

/** Compact top bar for phones and tablets. */
export function MobileHeader({ onOpenNav }: { onOpenNav: () => void }) {
  const { data: user } = useMe()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2" aria-label="Orbit home">
          <OrbitMark className="size-7" />
          <span className="font-display text-base tracking-[0.18em] text-ice">ORBIT</span>
        </Link>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Open orbit navigation"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-carbon px-3 text-[0.6875rem] font-medium text-paper"
          >
            <Orbit className="size-4" />
            Orbit
          </button>
          <ThemeToggle className="ring-0" />
          <NotificationBell className="size-9" />
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="ml-1 grid size-9 place-items-center rounded-full bg-carbon text-[0.625rem] font-medium text-paper"
          >
            {initialsOf(user?.name ?? 'Orbit')}
          </Link>
        </div>
      </div>
    </header>
  )
}
