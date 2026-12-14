import { useState } from 'react'
import { Bell } from 'lucide-react'
import { NotificationMenu } from '@/components/layout/NotificationMenu'
import { useUnreadNotices } from '@/hooks/useNotices'
import { cn } from '@/lib/utils'

/** Bell button with the live unread count and a dismissible notice panel. */
export function NotificationBell({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const { data, unread } = useUnreadNotices()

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
          <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-magenta text-[0.5625rem] font-bold text-paper ring-2 ring-ink">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? <NotificationMenu items={data?.data ?? []} onClose={() => setOpen(false)} /> : null}
    </div>
  )
}
