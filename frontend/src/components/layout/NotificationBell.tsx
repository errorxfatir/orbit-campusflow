import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Bell } from 'lucide-react'
import { NotificationMenu } from '@/components/layout/NotificationMenu'
import { notifications as seed } from '@/data/dashboard'
import { cn } from '@/lib/utils'

export type NotificationItem = (typeof seed)[number]

type NotificationApi = {
  items: NotificationItem[]
  markAllRead: () => void
}

const NotificationContext = createContext<NotificationApi | null>(null)

/** One shared inbox, so the desktop and mobile bells never disagree. */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationItem[]>(seed)

  const value = useMemo<NotificationApi>(
    () => ({
      items,
      markAllRead: () => setItems((current) => current.map((item) => ({ ...item, unread: false }))),
    }),
    [items],
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

/** Bell button with an unread badge and a dismissible notification panel. */
export function NotificationBell({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const api = useContext(NotificationContext)
  if (!api) throw new Error('NotificationBell must be used inside NotificationProvider')

  const unread = api.items.filter((item) => item.unread).length

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          'relative grid size-10 place-items-center rounded-full text-lavender transition hover:bg-carbon/[0.07] hover:text-ice',
          className,
        )}
      >
        <Bell className="size-[18px]" />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-pink text-[0.5625rem] font-bold text-paper ring-2 ring-ink">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <NotificationMenu items={api.items} onClose={() => setOpen(false)} onMarkAllRead={api.markAllRead} />
      ) : null}
    </div>
  )
}
