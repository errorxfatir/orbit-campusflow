import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { OrbitPage } from '@/config/navigation'
import { playKeyTone } from '@/lib/keySound'

/**
 * Page numbers work anywhere on a desktop page: press 1 to open page 01, 0 for
 * the home page. Typing in a field, a modifier key or an open dialog takes
 * priority, so the keys never fire by accident.
 */
export function ShortcutKeys({ pages, home }: { pages: OrbitPage[]; home: string }) {
  const navigate = useNavigate()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.repeat) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return
      if (event.key !== '0' && !/^[1-9]$/.test(event.key)) return

      playKeyTone(event.key)

      if (event.key === '0') {
        event.preventDefault()
        navigate(home)
        return
      }

      const page = pages.find((item) => item.no === event.key.padStart(2, '0'))
      if (!page) return
      event.preventDefault()
      navigate(page.to)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pages, home, navigate])

  return null
}
