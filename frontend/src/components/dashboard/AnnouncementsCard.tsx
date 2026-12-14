import { Link } from 'react-router-dom'
import { ArrowRight, Megaphone } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { noticeAge, useNotices } from '@/hooks/useNotices'
import { cn } from '@/lib/utils'

/** The three newest real notices, with a link to the full page. */
export function AnnouncementsCard({ className }: { className?: string }) {
  const { data, isPending } = useNotices('all')
  const rows = (data?.data ?? []).slice(0, 3)

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<Megaphone className="size-4" />}
        title="Announcements"
        hint="From your campus"
        action={
          <Link
            to="/notices"
            className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-lavender transition hover:text-ice"
          >
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      {isPending ? (
        <div className="mt-3 flex-1 space-y-2 px-5 pb-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-4 w-full animate-pulse rounded bg-carbon/[0.06]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-3 flex-1 px-5 pb-5 text-[0.6875rem] text-lavender-dim">
          No notice yet. Messages from the campus office appear here.
        </p>
      ) : (
        <ul className="mt-3 flex-1 space-y-3 px-5 pb-5">
          {rows.map((item) => (
            <li key={item.id} className="flex gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  item.readAt ? 'bg-carbon/25' : 'bg-neon shadow-[0_0_0_3px_rgba(22,21,15,0.12)]',
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link to="/notices" className="truncate text-[0.8125rem] font-semibold leading-snug text-ice hover:underline">
                    {item.title}
                  </Link>
                  <time className="shrink-0 text-[0.625rem] text-lavender-dim">
                    {noticeAge(item.createdAt)}
                  </time>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[0.6875rem] leading-snug text-lavender-dim">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
