import { useState } from 'react'
import { Bell, BellRing, Check, Inbox, Megaphone } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import {
  noticeAge,
  useMarkAllNoticesRead,
  useMarkNoticeRead,
  useNotices,
  type NoticeFilter,
} from '@/hooks/useNotices'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'

/** Every notice the student has, with the ones they have not opened first. */
export function NoticesPage() {
  const [filter, setFilter] = useState<NoticeFilter>('all')
  const { data, isPending, isError, error } = useNotices(filter)
  const markOne = useMarkNoticeRead()
  const markAll = useMarkAllNoticesRead()
  const toast = useToast()

  const unread = data?.unread ?? 0

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl text-ice">Notices</h1>
          <p className="mt-1 text-xs text-lavender">
            Messages from the campus office about fees, registration, exams and results.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-line p-0.5" role="tablist" aria-label="Notice filter">
            {(['all', 'unread'] as NoticeFilter[]).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-[0.6875rem] font-medium capitalize transition',
                  filter === value ? 'bg-carbon text-paper' : 'text-lavender hover:text-ice',
                )}
              >
                {value}
                {value === 'unread' && unread > 0 ? ` (${unread})` : ''}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="soft"
            onClick={() =>
              markAll.mutate(undefined, {
                onSuccess: () => toast.show('All notices marked as read.', 'success'),
                onError: (cause) => toast.show(errorMessage(cause), 'error'),
              })
            }
            disabled={unread === 0 || markAll.isPending}
          >
            <Check className="size-3.5" />
            Mark all read
          </Button>
        </div>
      </div>

      {isPending ? (
        <Card className="mt-4 space-y-3 p-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-4 w-full" />
          ))}
        </Card>
      ) : isError ? (
        <div className="mt-4">
          <Alert tone="error" title="Notices did not load">
            {errorMessage(error)}
          </Alert>
        </div>
      ) : data && data.data.length === 0 ? (
        <Card className="mt-4 flex flex-col items-center px-6 py-16 text-center">
          {filter === 'unread' ? (
            <BellRing className="size-5 text-cyan" />
          ) : (
            <Inbox className="size-5 text-magenta" />
          )}
          <p className="mt-2 text-sm font-semibold text-ice">
            {filter === 'unread' ? 'No unread notices' : 'No notices yet'}
          </p>
          <p className="mt-1 text-xs text-lavender-dim">
            {filter === 'unread'
              ? 'You have read every message.'
              : 'Messages from the campus office will appear here.'}
          </p>
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {data?.data.map((notice) => {
            const isUnread = !notice.readAt
            return (
              <Card
                key={notice.id}
                className={cn('p-4 sm:p-5', isUnread && 'border-neon/30')}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 grid size-8 shrink-0 place-items-center rounded-full',
                      notice.type === 'announcement'
                        ? 'bg-neon/15 text-[#94401f]'
                        : 'bg-carbon/[0.06] text-lavender',
                    )}
                  >
                    {notice.type === 'announcement' ? (
                      <Megaphone className="size-4" />
                    ) : (
                      <Bell className="size-4" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ice">{notice.title}</p>
                      {isUnread ? <Badge tone="violet">New</Badge> : null}
                      <span className="font-mono text-[0.625rem] uppercase tracking-wide text-lavender-dim">
                        {noticeAge(notice.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-lavender">
                      {notice.body}
                    </p>
                  </div>

                  {isUnread ? (
                    <button
                      type="button"
                      onClick={() =>
                        markOne.mutate(notice.id, {
                          onError: (cause) => toast.show(errorMessage(cause), 'error'),
                        })
                      }
                      disabled={markOne.isPending}
                      className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[0.625rem] font-medium text-lavender transition hover:text-ice disabled:opacity-50"
                    >
                      Mark read
                    </button>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
