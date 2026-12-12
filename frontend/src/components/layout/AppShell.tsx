import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { SearchDialog } from '@/components/search/SearchDialog'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { MobileNav } from '@/components/layout/MobileNav'
import { NotificationProvider } from '@/components/layout/NotificationBell'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { MusicBar } from '@/components/music/MusicBar'
import { PlayerProvider } from '@/components/music/PlayerProvider'

export function AppShell() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function onOpen() {
      setSearchOpen(true)
    }
    window.addEventListener('orbit:open-search', onOpen)
    return () => window.removeEventListener('orbit:open-search', onOpen)
  }, [])

  // A new route starts at the top of the page, like a normal page load.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <PlayerProvider>
      <NotificationProvider>
        <div className="relative min-h-dvh bg-void">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(160,32,240,0.16),transparent_55%),radial-gradient(ellipse_at_95%_10%,rgba(255,52,125,0.1),transparent_50%)]"
          />

          <Sidebar />

          <div className="relative lg:pl-[264px]">
            <MobileHeader />
            <Topbar />

            <div ref={mainRef}>
              <main className="mx-auto w-full max-w-[1440px] px-4 pb-28 sm:px-6 lg:px-8 lg:pb-32 xl:px-10">
                <Outlet />
              </main>
            </div>
          </div>

          <MobileNav />
          <MusicBar />
          <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
        </div>
      </NotificationProvider>
    </PlayerProvider>
  )
}
