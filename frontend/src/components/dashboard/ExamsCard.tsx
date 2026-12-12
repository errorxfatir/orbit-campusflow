import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Clock, FileText } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { upcomingExams } from '@/data/dashboard'
import { cn } from '@/lib/utils'

/** Live countdown. Recalculates every 30s so the timer never goes stale. */
function useCountdown(target: string) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const diff = new Date(target).getTime() - now
  if (diff <= 0) return 'Starting soon'

  const minutes = Math.floor(diff / 60_000)
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const mins = minutes % 60

  if (days > 0) return `${days}d ${hours}h ${mins}m`
  if (hours > 0) return `${hours}h ${mins}m`
  return `${mins}m`
}

export function ExamsCard({ className }: { className?: string }) {
  const exam = upcomingExams[0]
  const countdown = useCountdown(exam.date)
  const dateLabel = new Date(exam.date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const timeLabel = new Date(exam.date).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<CalendarClock className="size-4" />}
        title="Upcoming exams"
        hint="Your next paper"
        action={
          <span className="inline-flex items-center gap-1 rounded-full bg-pink/12 px-2 py-1 text-[0.625rem] font-semibold tabular-nums text-[#ffb4c7] ring-1 ring-inset ring-pink/25">
            <Clock className="size-3" />
            {countdown}
          </span>
        }
      />

      <div className="mt-3 flex flex-1 flex-col gap-3 px-5 pb-5">
        <div className="flex items-start gap-3 rounded-[0.85rem] border border-line bg-white/[0.035] p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-control bg-neon/15 text-[#d9b3ff] ring-1 ring-inset ring-neon/25">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.8125rem] font-semibold leading-tight text-ice">{exam.course}</p>
            <p className="mt-1 whitespace-nowrap text-[0.6875rem] text-lavender-dim">
              {dateLabel} · {timeLabel}
            </p>
            <p className="text-[0.625rem] text-lavender-dim/80">{exam.room}</p>
          </div>
          <Link
            to="/exams"
            className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-neon to-magenta px-3 py-1.5 text-[0.625rem] font-semibold text-white transition hover:brightness-110"
          >
            Prepare
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <Link
          to="/exams"
          className="mt-auto inline-flex items-center gap-1 text-[0.6875rem] font-medium text-lavender transition hover:text-ice"
        >
          See full date sheet
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Card>
  )
}
