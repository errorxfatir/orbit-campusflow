import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { SearchDialog } from '@/components/search/SearchDialog'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { NotificationProvider } from '@/components/layout/NotificationBell'
import { Topbar } from '@/components/layout/Topbar'
import { OrbitNav } from '@/components/nav/OrbitNav'
import { ShortcutKeys } from '@/components/nav/ShortcutKeys'
import { studentOrbitPages } from '@/config/navigation'
import { MusicBar } from '@/components/music/MusicBar'
import { PlayerProvider } from '@/components/music/PlayerProvider'

export function AppShell() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)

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
          <MobileHeader onOpenNav={() => setNavOpen(true)} />
          <Topbar onOpenNav={() => setNavOpen(true)} />

          <div ref={mainRef}>
            <main className="mx-auto w-full max-w-[1440px] px-4 pb-28 sm:px-6 lg:px-8 lg:pb-32 xl:px-10">
              <Outlet />
            </main>
          </div>

          <MusicBar />
          <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
          <ShortcutKeys pages={studentOrbitPages} home="/" />

          <OrbitNav
            open={navOpen}
            onClose={() => setNavOpen(false)}
            pages={studentOrbitPages}
            home={{ label: 'Home', to: '/' }}
            caption="Student portal"
          />
        </div>
      </NotificationProvider>
    </PlayerProvider>
  )
}
