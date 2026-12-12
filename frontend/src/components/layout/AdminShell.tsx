import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  CalendarClock,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Receipt,
  Users,
} from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { useLogout, useMe } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const adminNav = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Challans', to: '/admin/challans', icon: Receipt },
  { label: 'Registrations', to: '/admin/registrations', icon: ClipboardList },
  { label: 'Window', to: '/admin/window', icon: CalendarClock },
  { label: 'Exams & date sheet', to: '/admin/exams', icon: FileText },
  { label: 'Results', to: '/admin/results', icon: GraduationCap },
]

export function AdminShell() {
  const { data: user } = useMe()
  const logout = useLogout()

  return (
    <div className="min-h-dvh bg-void">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(160,32,240,0.14),transparent_55%),radial-gradient(ellipse_at_90%_20%,rgba(255,52,125,0.08),transparent_50%)]"
      />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-line bg-ink/80 backdrop-blur-2xl lg:flex">
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <OrbitMark className="size-9" />
          <div className="leading-none">
            <p className="font-display text-base font-semibold tracking-[0.22em] text-ice">ORBIT</p>
            <p className="mt-1 text-[0.5625rem] uppercase tracking-[0.16em] text-lavender-dim">Admin console</p>
          </div>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto px-3">
          {adminNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-control px-3 py-2.5 text-[0.8125rem] transition',
                  isActive
                    ? 'bg-gradient-to-r from-neon to-magenta font-semibold text-white shadow-[0_10px_26px_-12px_rgba(224,43,255,0.8)]'
                    : 'font-medium text-lavender hover:bg-white/[0.05] hover:text-ice',
                )
              }
            >
              <item.icon className="size-4 shrink-0" strokeWidth={1.8} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <div className="flex items-center gap-2.5 rounded-control px-2 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-neon to-pink text-[0.625rem] font-bold text-white">
              {user?.name
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('') ?? 'AD'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ice">{user?.name ?? 'Administrator'}</p>
              <p className="truncate text-[0.625rem] text-lavender-dim">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="mt-1 flex w-full items-center gap-2 rounded-control px-3 py-2 text-xs text-lavender transition hover:bg-white/[0.06] hover:text-ice disabled:opacity-50"
          >
            {logout.isPending ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
            Sign out
          </button>
        </div>
      </aside>

      <div className="relative lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line bg-void/85 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
            <div className="flex items-center gap-2">
              <OrbitMark className="size-7" />
              <span className="font-display text-xs font-semibold tracking-[0.22em] text-ice">ADMIN</span>
            </div>
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.6875rem] text-lavender"
            >
              <LogOut className="size-3.5" /> Sign out
            </button>
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2 lg:hidden">
            {adminNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full px-3 py-1.5 text-[0.6875rem] transition',
                    isActive
                      ? 'bg-gradient-to-r from-neon to-magenta font-semibold text-white'
                      : 'bg-white/[0.05] text-lavender',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 pb-12 pt-5 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
