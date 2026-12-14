import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  GraduationCap,
  LifeBuoy,
  Loader2,
  LogOut,
  Receipt,
  Settings,
  UserRound,
} from 'lucide-react'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { useDismiss } from '@/hooks/useDismiss'
import { useLogout, useMe } from '@/hooks/useAuth'
import { initialsOf } from '@/lib/format'

const menuItems = [
  { label: 'My profile', to: '/profile', icon: UserRound },
  { label: 'Fee and challan', to: '/fees', icon: Receipt },
  { label: 'My results', to: '/results', icon: GraduationCap },
  { label: 'Help and contact', to: '/help', icon: LifeBuoy },
  { label: 'Settings', to: '/settings', icon: Settings },
]

/** Notifications and the profile dropdown for desktop. */
export function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false))
  const { data: user } = useMe()
  const logout = useLogout()

  return (
    <div className="flex items-center gap-1.5" ref={ref}>
      <NotificationBell />

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Open profile menu"
          className="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-carbon/[0.06]"
        >
          <span className="grid size-9 place-items-center rounded-full bg-carbon text-xs font-medium text-paper">
            {initialsOf(user?.name ?? 'Orbit')}
          </span>
          <ChevronDown className={`size-4 text-lavender transition ${open ? 'rotate-180' : ''}`} />
        </button>

        {open ? (
          <div
            role="menu"
            aria-label="Profile menu"
            className="glass-raised absolute right-0 top-12 z-50 w-64 rounded-card p-1.5 shadow-card"
          >
            <div className="px-2.5 py-2.5">
              <p className="text-sm font-semibold text-ice">{user?.name}</p>
              <p className="truncate text-xs text-lavender-dim">{user?.email}</p>
              <p className="mt-1.5 inline-flex rounded-full bg-carbon/[0.05] px-2 py-0.5 text-[0.625rem] text-lavender ring-1 ring-line">
                Semester {user?.semester} · {user?.department}
              </p>
            </div>

            <div className="my-1 h-px bg-line" />

            {menuItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-[0.4rem] px-2.5 py-2 text-[0.8125rem] text-lavender transition hover:bg-carbon/[0.06] hover:text-ice"
              >
                <item.icon className="size-4" strokeWidth={1.8} />
                {item.label}
              </Link>
            ))}

            <div className="my-1 h-px bg-line" />
            <button
              type="button"
              role="menuitem"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex w-full items-center gap-2.5 rounded-[0.4rem] px-2.5 py-2 text-[0.8125rem] text-lavender transition hover:bg-carbon/[0.06] hover:text-ice disabled:opacity-50"
            >
              {logout.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4" strokeWidth={1.8} />
              )}
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
