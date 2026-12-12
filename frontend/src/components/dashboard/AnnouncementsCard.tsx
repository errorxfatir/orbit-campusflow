import { Link } from 'react-router-dom'
import { ArrowRight, Megaphone } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { announcements } from '@/data/dashboard'
import { cn } from '@/lib/utils'

const dotTone = {
  pink: 'bg-pink shadow-[0_0_0_3px_rgba(255,52,125,0.16)]',
  violet: 'bg-neon shadow-[0_0_0_3px_rgba(160,32,240,0.16)]',
  cyan: 'bg-cyan shadow-[0_0_0_3px_rgba(40,230,195,0.16)]',
}

export function AnnouncementsCard({ className }: { className?: string }) {
  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<Megaphone className="size-4" />}
        title="Announcements"
        hint="From your campus"
        action={
          <Link
            to="/announcements"
            className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-lavender transition hover:text-ice"
          >
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <ul className="mt-3 flex-1 space-y-3 px-5 pb-5">
        {announcements.map((item) => (
          <li key={item.id} className="flex gap-3">
            <span
              aria-hidden="true"
              className={cn('mt-1.5 size-2 shrink-0 rounded-full', dotTone[item.tone])}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[0.8125rem] font-semibold leading-snug text-ice">{item.title}</p>
                <time className="shrink-0 text-[0.625rem] text-lavender-dim">{item.date}</time>
              </div>
              <p className="mt-0.5 text-[0.6875rem] leading-snug text-lavender-dim">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
