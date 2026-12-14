import { Link } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { useDismiss } from '@/hooks/useDismiss'
import { noticeAge, useMarkAllNoticesRead, type Notice } from '@/hooks/useNotices'
import { useToast } from '@/components/ui/Toast'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'

type Props = {
  items: Notice[]
  onClose: () => void
}

/** The newest five notices, with a link to the full Notices page. */
export function NotificationMenu({ items, onClose }: Props) {
  const ref = useDismiss<HTMLDivElement>(true, onClose)
  const markAll = useMarkAllNoticesRead()
  const toast = useToast()
  const unread = items.some((item) => !item.readAt)
  const shown = items.slice(0, 5)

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

      {shown.length === 0 ? (
        <p className="px-2.5 py-4 text-xs text-lavender-dim">No notices yet.</p>
      ) : (
        <ul className="space-y-0.5">
          {shown.map((item) => (
            <li key={item.id} className="rounded-[0.7rem] px-2.5 py-2 transition hover:bg-carbon/[0.05]">
              <div className="flex items-start gap-2.5">
                <span
                  className={cn(
                    'mt-1.5 size-1.5 shrink-0 rounded-full',
                    item.readAt ? 'bg-carbon/20' : 'bg-magenta',
                  )}
                />
                <div className="min-w-0">
                  <p className="text-[0.8125rem] font-medium leading-snug text-ice">{item.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-lavender-dim">{item.body}</p>
                  <p className="mt-1 text-[0.6875rem] text-lavender-dim/70">{noticeAge(item.createdAt)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-1 flex items-center justify-between border-t border-line px-2.5 py-2">
        <button
          type="button"
          onClick={() =>
            markAll.mutate(undefined, {
              onSuccess: () => toast.show('All notices marked as read.', 'success'),
              onError: (cause) => toast.show(errorMessage(cause), 'error'),
            })
          }
          disabled={!unread || markAll.isPending}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-lavender transition hover:text-ice disabled:opacity-50"
        >
          <Check className="size-3.5 text-cyan" />
          {unread ? 'Mark all as read' : 'All read'}
        </button>

        <Link
          to="/notices"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#94401f] hover:text-ice"
        >
          All notices <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}
