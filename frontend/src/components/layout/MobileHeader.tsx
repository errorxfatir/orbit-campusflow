import { Link } from 'react-router-dom'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { useMe } from '@/hooks/useAuth'
import { initialsOf } from '@/lib/format'

/** Compact top bar for phones and tablets. */
export function MobileHeader() {
  const { data: user } = useMe()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void/80 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2" aria-label="Orbit home">
          <OrbitMark className="size-7 drop-shadow-[0_0_10px_rgba(224,43,255,0.5)]" />
          <span className="font-display text-sm font-semibold tracking-[0.24em] text-ice">ORBIT</span>
        </Link>

        <div className="flex items-center gap-0.5">
          <NotificationBell className="size-9" />
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="ml-1 grid size-9 place-items-center rounded-full bg-gradient-to-br from-neon via-magenta to-pink text-[0.625rem] font-bold text-white ring-2 ring-white/15"
          >
            {initialsOf(user?.name ?? 'Orbit')}
          </Link>
        </div>
      </div>
    </header>
  )
}
