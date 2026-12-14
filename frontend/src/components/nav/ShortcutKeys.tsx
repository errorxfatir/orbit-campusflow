import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ShortcutRow } from '@/config/navigation'
import { playKeyTone } from '@/lib/keySound'

/**
 * One key per page, anywhere on a page: 0 is home, 1 to 8 the orbit pages, and
 * T, H, P, S the pages under the sidebar. Typing in a field, a modifier key or
 * an open dialog takes priority, so a key never fires by accident.
 */
export function ShortcutKeys({ shortcuts }: { shortcuts: ShortcutRow[] }) {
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

      const key = event.key.toLowerCase()
      if (!/^[0-9]$/.test(key) && !/^[thps]$/.test(key)) return

      playKeyTone(key)

      const row = shortcuts.find((item) => item.key === key)
      if (!row) return
      event.preventDefault()
      navigate(row.to)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shortcuts, navigate])

  return null
}
