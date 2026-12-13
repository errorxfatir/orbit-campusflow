import { Check, X } from 'lucide-react'
import type { NotificationItem } from '@/components/layout/NotificationBell'
import { useDismiss } from '@/hooks/useDismiss'
import { cn } from '@/lib/utils'

type Props = {
  items: NotificationItem[]
  onClose: () => void
  onMarkAllRead: () => void
}

export function NotificationMenu({ items, onClose, onMarkAllRead }: Props) {
  const ref = useDismiss<HTMLDivElement>(true, onClose)
  const unread = items.some((item) => item.unread)

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Notifications"
      className="glass-raised absolute right-0 top-12 z-50 w-[19rem] rounded-card p-1.5 shadow-card"
    >
      <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lavender-dim">
          Notifications
        </p>
        <button
          type="button"
          onClick={onClose}
          className="grid size-6 place-items-center rounded-full text-lavender-dim hover:bg-carbon/10 hover:text-ice"
          aria-label="Close notifications"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <ul className="space-y-0.5">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-[0.7rem] px-2.5 py-2 transition hover:bg-carbon/[0.05]"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={cn(
                  'mt-1.5 size-1.5 shrink-0 rounded-full',
                  item.unread ? 'bg-magenta' : 'bg-carbon/20',
                )}
              />
              <div className="min-w-0">
                <p className="text-[0.8125rem] font-medium leading-snug text-ice">{item.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-lavender-dim">{item.body}</p>
                <p className="mt-1 text-[0.6875rem] text-lavender-dim/70">{item.time}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-1 border-t border-line px-2.5 py-2">
        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={!unread}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-lavender transition hover:text-ice disabled:opacity-50"
        >
          <Check className="size-3.5 text-cyan" />
          {unread ? 'Mark all as read' : 'All notifications read'}
        </button>
      </div>
    </div>
  )
}
