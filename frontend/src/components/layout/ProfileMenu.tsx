import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, GraduationCap, LogOut, Settings, UserRound } from 'lucide-react'
import { NotificationBell } from '@/components/layout/NotificationBell'
import { student } from '@/data/dashboard'
import { useDismiss } from '@/hooks/useDismiss'

const menuItems = [
  { label: 'My profile', to: '/profile', icon: UserRound },
  { label: 'My grades', to: '/grades', icon: GraduationCap },
  { label: 'Settings', to: '/settings', icon: Settings },
]

/** Search, notifications and the profile dropdown for desktop. */
export function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false))

  return (
    <div className="flex items-center gap-1.5" ref={ref}>
      <NotificationBell />

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-white/[0.06]"
        >
          <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-neon via-magenta to-pink text-xs font-bold text-white ring-2 ring-white/15">
            {student.initials}
          </span>
          <ChevronDown
            className={`size-4 text-lavender transition ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open ? (
          <div
            role="menu"
            aria-label="Profile menu"
            className="glass-raised absolute right-0 top-12 z-50 w-60 rounded-card p-1.5 shadow-card"
          >
            <div className="px-2.5 py-2.5">
              <p className="text-sm font-semibold text-ice">{student.fullName}</p>
              <p className="truncate text-xs text-lavender-dim">{student.email}</p>
              <p className="mt-1.5 inline-flex rounded-full bg-white/[0.06] px-2 py-0.5 text-[0.625rem] text-lavender ring-1 ring-white/10">
                {student.semester} · {student.programme}
              </p>
            </div>

            <div className="my-1 h-px bg-line" />

            {menuItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-[0.7rem] px-2.5 py-2 text-[0.8125rem] text-lavender transition hover:bg-white/[0.06] hover:text-ice"
              >
                <item.icon className="size-4" strokeWidth={1.8} />
                {item.label}
              </Link>
            ))}

            <div className="my-1 h-px bg-line" />
            <button
              type="button"
              disabled
              title="Sign in arrives with the authentication phase"
              className="flex w-full cursor-not-allowed items-center gap-2.5 rounded-[0.7rem] px-2.5 py-2 text-[0.8125rem] text-lavender-dim opacity-60"
            >
              <LogOut className="size-4" strokeWidth={1.8} />
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
