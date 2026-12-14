import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Sunset } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { schedule } from '@/data/dashboard'
import { cn } from '@/lib/utils'

export function ScheduleCard({ className }: { className?: string }) {
  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<CalendarDays className="size-4" />}
        title="Today's schedule"
        hint="3 sessions · Fri, Dec 12"
        action={
          <Link
            to="/my-courses#timetable"
            className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-lavender transition hover:text-ice"
          >
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <ol className="relative mt-4 flex-1 px-5 pb-5">
        <span
          aria-hidden="true"
          className="absolute bottom-5 left-[5.45rem] top-1 w-px bg-gradient-to-b from-carbon/40 via-carbon/15 to-transparent"
        />

        {schedule.map((item, index) => (
          <li key={item.id} className="relative flex items-start gap-3 py-[0.4rem]">
            <time className="w-[3.6rem] shrink-0 pt-1 text-[0.6875rem] font-medium tabular-nums text-lavender-dim">
              {item.time}
            </time>

            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 mt-[0.42rem] size-2.5 shrink-0 rounded-full',
                index === schedule.length - 1
                  ? 'bg-cyan shadow-[0_0_0_4px_rgba(40,230,195,0.14)]'
                  : 'bg-neon shadow-[0_0_0_4px_rgba(22,21,15,0.12)]',
              )}
            />

            <div className="min-w-0 flex-1 pt-px">
              <p className="truncate text-[0.8125rem] font-semibold leading-tight text-ice">
                {item.display}
              </p>
              <p className="truncate text-[0.6875rem] leading-tight text-lavender-dim">
                {item.title} · {item.room}
              </p>
            </div>

            <Badge tone={item.kind === 'Lab' ? 'cyan' : 'violet'} className="mt-0.5 shrink-0">
              {item.kind}
            </Badge>
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <span className="inline-flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
          <Sunset className="size-3 text-amber" />
          Day ends at 4:30 PM
        </span>
        <span className="text-[0.625rem] text-lavender-dim">6 contact hours</span>
      </div>
    </Card>
  )
}
