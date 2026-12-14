import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Loader2, LogOut, Orbit } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { OrbitNav } from '@/components/nav/OrbitNav'
import { ShortcutKeys } from '@/components/nav/ShortcutKeys'
import { ShortcutSheet } from '@/components/nav/ShortcutSheet'
import { Sidebar } from '@/components/layout/Sidebar'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { adminOrbitPages, adminShortcuts, adminSidebarGroups } from '@/config/navigation'
import { useLogout, useMe } from '@/hooks/useAuth'
import { usePrefs } from '@/lib/prefs'

/**
 * Admin console. The side menu and the orbit show the same eight pages; either
 * one can be folded away.
 */
export function AdminShell() {
  const { data: user } = useMe()
  const logout = useLogout()
  const [navOpen, setNavOpen] = useState(false)
  const { prefs, update } = usePrefs()

  return (
    <div className="flex min-h-dvh bg-void">
      <Sidebar
        groups={adminSidebarGroups}
        shortcuts={adminShortcuts}
        open={prefs.sidebarOpen}
        onToggle={() => update('sidebarOpen', !prefs.sidebarOpen)}
        home="/admin"
        caption="Admin console"
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-line bg-void">
          <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Link to="/admin" className="flex shrink-0 items-center gap-2.5" aria-label="Orbit admin home">
              <OrbitMark className="size-8" />
              <span className="font-display text-lg tracking-[0.16em] text-ice">ORBIT</span>
              <span className="hidden font-mono text-[0.5rem] uppercase tracking-[0.16em] text-lavender-dim sm:inline">
                Admin
              </span>
            </Link>

            {prefs.orbitNav ? (
              <>
                <button
                  type="button"
                  onClick={() => setNavOpen(true)}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-carbon px-3.5 text-[0.75rem] font-medium text-paper transition hover:bg-neon sm:h-11 sm:px-4 sm:text-[0.8125rem]"
                >
                  <Orbit className="size-4" />
                  Orbit
                </button>

                <ShortcutSheet shortcuts={adminShortcuts} className="hidden sm:block" />
              </>
            ) : null}

            <div className="ml-auto flex items-center gap-1.5">
              <span className="hidden truncate text-[0.6875rem] text-lavender-dim xl:block">
                {user?.name ?? 'Administrator'}
              </span>
              <ThemeToggle />
              <button
                type="button"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[0.6875rem] text-lavender transition hover:text-ice disabled:opacity-50"
              >
                {logout.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <LogOut className="size-3.5" />
                )}
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 pb-14 pt-5 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <ShortcutKeys shortcuts={adminShortcuts} />

      {prefs.orbitNav ? (
        <OrbitNav
          open={navOpen}
          onClose={() => setNavOpen(false)}
          pages={adminOrbitPages}
          home={{ label: 'Overview', to: '/admin' }}
          caption="Admin console"
        />
      ) : null}
    </div>
  )
}
