import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, Sunset } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { TimetableResponse } from '@/types/portal'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** 09:00 → 9:00 AM. */
function to12h(time: string) {
  const [hourText, minuteText = '00'] = time.split(':')
  const hour = Number(hourText)
  if (Number.isNaN(hour)) return time
  return `${((hour + 11) % 12) + 1}:${minuteText} ${hour >= 12 ? 'PM' : 'AM'}`
}

function toMinutes(time: string) {
  const [hourText = '0', minuteText = '0'] = time.split(':')
  const hour = Number(hourText)
  const minute = Number(minuteText)
  return (Number.isNaN(hour) ? 0 : hour) * 60 + (Number.isNaN(minute) ? 0 : minute)
}

/**
 * Today's classes from the student's own timetable. When today has no class,
 * the card shows the next day that does, so it is never an empty box.
 */
export function ScheduleCard({ className }: { className?: string }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['academics', 'timetable'],
    queryFn: () => api.get<TimetableResponse>('/academics/timetable'),
    staleTime: 30_000,
  })

  const today = new Date()
  const todayDay = today.getDay()
  const allSessions = data?.sessions ?? []
  const todaySessions = allSessions.filter((row) => row.dayOfWeek === todayDay)

  const nextDay = [1, 2, 3, 4, 5, 6, 0]
    .map((offset) => (todayDay + offset) % 7)
    .find((day) => allSessions.some((row) => row.dayOfWeek === day))
  const sessions = todaySessions.length
    ? todaySessions
    : allSessions.filter((row) => row.dayOfWeek === nextDay)

  const shownDay = todaySessions.length ? todayDay : nextDay
  const dateLabel = today.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
  const totalMinutes = sessions.reduce((sum, row) => sum + Math.max(0, toMinutes(row.endTime) - toMinutes(row.startTime)), 0)
  const dayEnds = sessions.at(-1)?.endTime

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<CalendarDays className="size-4" />}
        title="Today's schedule"
        hint={
          isPending
            ? 'Loading your timetable'
            : todaySessions.length
              ? `${todaySessions.length} ${todaySessions.length === 1 ? 'class' : 'classes'} · ${dateLabel}`
              : shownDay !== undefined
                ? `No class today · ${DAY_NAMES[shownDay]}`
                : 'No classes this week'
        }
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

      {isPending ? (
        <div className="mt-4 flex-1 space-y-3 px-5 pb-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-9 animate-pulse rounded bg-carbon/[0.06]" />
          ))}
        </div>
      ) : isError ? (
        <p className="mt-3 flex-1 px-5 pb-5 text-[0.6875rem] text-[#8c2a1e]">{errorMessage(error)}</p>
      ) : sessions.length === 0 ? (
        <p className="mt-3 flex-1 px-5 pb-5 text-[0.6875rem] text-lavender-dim">
          Your registered courses have no class time yet. Open My courses to see the weekly
          timetable.
        </p>
      ) : (
        <ol className="relative mt-4 flex-1 px-5 pb-5">
          <span
            aria-hidden="true"
            className="absolute bottom-5 left-[5.45rem] top-1 w-px bg-gradient-to-b from-carbon/40 via-carbon/15 to-transparent"
          />

          {sessions.map((item, index) => {
            const isLab = item.room.toLowerCase().includes('lab')
            const isLast = index === sessions.length - 1
            return (
              <li key={item.id} className="relative flex items-start gap-3 py-[0.4rem]">
                <time className="w-[3.6rem] shrink-0 pt-1 text-[0.6875rem] font-medium tabular-nums text-lavender-dim">
                  {to12h(item.startTime)}
                </time>

                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 mt-[0.42rem] size-2.5 shrink-0 rounded-full',
                    isLast
                      ? 'bg-cyan shadow-[0_0_0_4px_rgba(40,230,195,0.14)]'
                      : 'bg-neon shadow-[0_0_0_4px_rgba(22,21,15,0.12)]',
                  )}
                />

                <div className="min-w-0 flex-1 pt-px">
                  <p className="line-clamp-2 text-[0.8125rem] font-semibold leading-tight text-ice">
                    {item.course.code} — {item.course.title}
                  </p>
                  <p className="truncate text-[0.6875rem] leading-tight text-lavender-dim">
                    {item.startTime}–{item.endTime} · {item.room}
                  </p>
                </div>

                <Badge tone={isLab ? 'cyan' : 'violet'} className="mt-0.5 shrink-0">
                  {isLab ? 'Lab' : 'Class'}
                </Badge>
              </li>
            )
          })}
        </ol>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <span className="inline-flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
          <Sunset className="size-3 text-amber" />
          {sessions.length
            ? `Day ends at ${to12h(dayEnds ?? sessions[0].endTime)}`
            : 'No class to attend'}
        </span>
        <span className="text-[0.625rem] text-lavender-dim">
          {sessions.length
            ? `${Math.round((totalMinutes / 60) * 10) / 10} contact hours`
            : 'Your timetable'}
        </span>
      </div>
    </Card>
  )
}
