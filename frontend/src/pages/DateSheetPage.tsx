import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, CalendarDays, Clock, MapPin, Printer } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { api, errorMessage } from '@/lib/api'
import { examDayParts, formatExamDate } from '@/lib/format'
import type { DateSheetResponse } from '@/types/academics'

export function DateSheetPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['datesheet'],
    queryFn: () => api.get<DateSheetResponse>('/exams/datesheet/my'),
  })

  return (
    <div className="pt-4 print:pt-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-ice">My date sheet</h1>
          <p className="text-xs text-lavender">
            Semester {data?.semester ?? 5} · only your registered courses, sorted by date.
          </p>
        </div>
        <Button
          variant="soft"
          size="sm"
          onClick={() => window.print()}
          disabled={!data?.published}
          className="print:hidden"
        >
          <Printer className="size-3.5" /> Print
        </Button>
      </div>

      {data && !data.feePaid ? (
        <Alert tone="error" title="Exam entry blocked: fee unpaid" className="mt-4 print:hidden">
          Clear your fee challan to sit these exams. Your entries are still listed for reference.
        </Alert>
      ) : null}

      <div className="mt-4 space-y-2.5">
        {isPending
          ? Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="p-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2 h-3 w-48" />
              </Card>
            ))
          : isError
            ? (
                <Card className="p-4">
                  <p className="text-xs text-[#ffb4c7]">{errorMessage(error)}</p>
                  <Button variant="soft" size="sm" className="mt-2" onClick={() => void refetch()}>
                    Try again
                  </Button>
                </Card>
              )
            : data && !data.published
              ? (
                  <div className="glass flex flex-col items-center rounded-card px-6 py-14 text-center">
                    <CalendarDays className="size-6 text-magenta" />
                    <p className="mt-3 text-sm font-semibold text-ice">Date sheet not published yet</p>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-lavender-dim">
                      The examination office checks rooms and times first. Your entries appear here the moment
                      the date sheet is published.
                    </p>
                  </div>
                )
              : data?.entries.length === 0
                ? (
                    <div className="glass rounded-card px-6 py-12 text-center">
                      <p className="text-sm font-semibold text-ice">No exams scheduled</p>
                      <p className="mt-1 text-xs text-lavender-dim">
                        Register for courses to receive their exam entries.
                      </p>
                    </div>
                  )
                : data?.entries.map((entry) => (
                    <Card key={entry.id} className="flex gap-3 p-4">
                      <div className="grid w-14 shrink-0 place-items-center rounded-control bg-white/[0.05] py-2 ring-1 ring-inset ring-white/10">
                        <p className="text-[0.5625rem] uppercase text-lavender-dim">
                          {examDayParts(entry.date).month}
                        </p>
                        <p className="font-display text-lg font-semibold leading-none text-ice">
                          {examDayParts(entry.date).day}
                        </p>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold text-ice">
                            {entry.courseCode} · {entry.courseTitle}
                          </p>
                          <Badge tone={entry.type === 'final' ? 'pink' : 'violet'}>{entry.type}</Badge>
                          {entry.revised ? <Badge tone="amber">Revised</Badge> : null}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] text-lavender">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" /> {entry.startTime} · {entry.durationMinutes} min
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" /> {entry.room}
                          </span>
                          <span>{entry.totalMarks} marks</span>
                        </div>
                        <p className="mt-1 text-[0.625rem] text-lavender-dim">
                          {formatExamDate(entry.date)} · {entry.title}
                        </p>
                        {entry.blocked ? (
                          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-pink/10 px-2 py-1 text-[0.625rem] font-medium text-[#ffb4c7] ring-1 ring-inset ring-pink/25">
                            <AlertTriangle className="size-3" /> {entry.blocked}
                          </p>
                        ) : null}
                      </div>
                    </Card>
                  ))}
      </div>

      {data?.published ? (
        <p className="mt-4 text-center text-[0.625rem] text-lavender-dim">
          Generated by Orbit. Bring your student card to every exam.
        </p>
      ) : null}
    </div>
  )
}
