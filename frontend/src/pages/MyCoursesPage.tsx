import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, BookOpen, CalendarDays, Clock, Loader2, LogOut, Users } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { DropResponse, MyRegistrationsResponse, RegistrationRow } from '@/types/registration'
import type { AttendanceResponse, TimetableResponse } from '@/types/portal'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export function MyCoursesPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [dropping, setDropping] = useState<RegistrationRow | null>(null)

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => api.get<MyRegistrationsResponse>('/registrations/my'),
    staleTime: 5_000,
  })

  const drop = useMutation({
    mutationFn: (registrationId: string) =>
      api.delete<DropResponse>(`/registrations/${registrationId}`),
    onSuccess: (response) => {
      toast.show(response.message, 'success')
      setDropping(null)
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
      void queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
    onError: (cause) => {
      toast.show(errorMessage(cause), 'error')
      setDropping(null)
    },
  })

  const timetable = useQuery({
    queryKey: ['academics', 'timetable'],
    queryFn: () => api.get<TimetableResponse>('/academics/timetable'),
    staleTime: 30_000,
  })

  const attendance = useQuery({
    queryKey: ['academics', 'attendance'],
    queryFn: () => api.get<AttendanceResponse>('/academics/attendance'),
    staleTime: 30_000,
  })

  const registrations = data?.data ?? []
  const registered = registrations.filter((row) => row.status === 'registered')
  const waitlisted = registrations.filter((row) => row.status === 'waitlisted')
  const credits = data?.meta.creditHours ?? 0
  const maxCredits = data?.meta.maxCreditHours ?? 18

  return (
    <div className="pt-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl text-ice">My courses</h1>
        <p className="text-xs text-lavender">
          Semester {data?.meta.window?.semester ?? 5} · {registered.length} registered ·{' '}
          {waitlisted.length} waitlisted
        </p>
      </div>

      <Card className="mt-4 flex items-center justify-between gap-4 p-4">
        <div>
          <p className="text-[0.625rem] uppercase tracking-[0.14em] text-lavender-dim">Credit load</p>
          <p className="mt-1 font-display text-xl text-ice">
            {credits} <span className="text-sm font-normal text-lavender">/ {maxCredits}</span>
          </p>
        </div>
        <div className="flex-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-carbon/10">
            <div
              className="h-full rounded-full bg-carbon transition-[width] duration-500"
              style={{ width: `${Math.min(100, (credits / maxCredits) * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-right text-[0.625rem] text-lavender-dim">
            {Math.max(0, maxCredits - credits)} credit hours left
          </p>
        </div>
      </Card>

      {data?.meta.window ? (
        <p className="mt-3 flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
          <Clock className="size-3" />
          Window closes {formatDate(data.meta.window.endTime)}. Dropping releases the seat instantly.
        </p>
      ) : null}

      {isError ? (
        <div className="glass mt-4 rounded-card p-4">
          <p className="text-xs text-[#8c2a1e]">{errorMessage(error)}</p>
          <Button variant="soft" size="sm" className="mt-2" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : null}

      <div className="mt-4 space-y-2.5">
        {isPending ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="p-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-2 h-3 w-48" />
            </Card>
          ))
        ) : (
          registrations.map((row) => (
            <Card key={row.id} className="flex items-center gap-3 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-neon/12 text-[#94401f] ring-1 ring-inset ring-neon/25">
                <BookOpen className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-semibold text-ice">{row.course.code}</p>
                  <Badge tone="neutral">{row.course.creditHours} cr</Badge>
                  {row.status === 'waitlisted' ? (
                    <Badge tone="amber">Waitlist #{row.waitlistPosition}</Badge>
                  ) : (
                    <Badge tone="cyan">Registered</Badge>
                  )}
                </div>
                <p className="truncate text-xs text-lavender">{row.course.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[0.625rem] text-lavender-dim">
                  <Users className="size-3" />
                  {row.course.enrolledCount}/{row.course.totalSeats} seats
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDropping(row)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[0.625rem] text-lavender transition hover:border-pink/30 hover:text-[#8c2a1e]"
              >
                <LogOut className="size-3" /> Drop
              </button>
            </Card>
          ))
        )}
      </div>

      {!isPending && registrations.length === 0 ? (
        <div className="glass mt-3 flex flex-col items-center rounded-card px-6 py-12 text-center">
          <BookOpen className="size-5 text-magenta" />
          <p className="mt-2 text-sm font-semibold text-ice">No courses yet</p>
          <p className="mt-1 max-w-xs text-xs text-lavender-dim">
            Register for courses while the window is open to build your semester.
          </p>
          <Link
            to="/registration"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#94401f] hover:text-ice"
          >
            Open registration <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      {drop.isPending ? (
        <p className="mt-3 flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
          <Loader2 className="size-3 animate-spin" /> Dropping course…
        </p>
      ) : null}

      <Card id="timetable" className="mt-4 scroll-mt-24 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ice">
              <CalendarDays className="size-3.5 text-lavender-dim" /> Weekly timetable
            </h2>
            <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
              Classes of the courses you are registered in this semester.
            </p>
          </div>
          {timetable.data?.semester ? (
            <Badge tone="neutral">Semester {timetable.data.semester}</Badge>
          ) : null}
        </div>

        {timetable.isPending ? (
          <Skeleton className="mt-3 h-16 w-full" />
        ) : timetable.isError ? (
          <p className="mt-3 text-xs text-[#8c2a1e]">{errorMessage(timetable.error)}</p>
        ) : timetable.data && timetable.data.sessions.length === 0 ? (
          <p className="mt-3 text-xs text-lavender-dim">
            No class is scheduled for your courses yet.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-5">
            {DAYS.map((label, index) => {
              const day = index + 1
              const sessions = timetable.data?.sessions.filter((row) => row.dayOfWeek === day) ?? []
              return (
                <div key={label} className="rounded-control border border-line p-2">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-lavender-dim">
                    {label}
                  </p>
                  {sessions.length === 0 ? (
                    <p className="mt-1.5 text-[0.625rem] text-lavender-dim">Free</p>
                  ) : (
                    <ul className="mt-1.5 space-y-1.5">
                      {sessions.map((session) => (
                        <li
                          key={session.id}
                          className="rounded-[0.4rem] bg-carbon/[0.05] px-1.5 py-1 text-[0.625rem] leading-tight"
                        >
                          <p className="font-semibold text-ice">{session.course.code}</p>
                          <p className="text-lavender-dim">
                            {session.startTime}–{session.endTime}
                          </p>
                          <p className="text-lavender-dim">{session.room}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {timetable.data && timetable.data.missingTimetable.length > 0 ? (
          <p className="mt-2 text-[0.625rem] text-lavender-dim">
            No class time yet for {timetable.data.missingTimetable.join(', ')}.
          </p>
        ) : null}
      </Card>

      <Card id="attendance" className="mt-3 scroll-mt-24 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-ice">Attendance</h2>
            <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
              Late counts as present. A course under 75% is marked as short.
            </p>
          </div>
          {attendance.data && attendance.data.overall.held > 0 ? (
            <p className="font-display text-lg text-ice">
              {attendance.data.overall.percent}%
              <span className="ml-1 text-[0.625rem] font-normal text-lavender-dim">
                overall · {attendance.data.overall.attended}/{attendance.data.overall.held} classes
              </span>
            </p>
          ) : null}
        </div>

        {attendance.isPending ? (
          <Skeleton className="mt-3 h-16 w-full" />
        ) : attendance.isError ? (
          <p className="mt-3 text-xs text-[#8c2a1e]">{errorMessage(attendance.error)}</p>
        ) : attendance.data && attendance.data.courses.length === 0 ? (
          <p className="mt-3 text-xs text-lavender-dim">
            No class has been marked for you yet. Attendance appears here after the teacher takes it.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {attendance.data?.courses.map((course) => (
              <li key={course.id}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold text-ice">{course.code}</span>
                    <span className="truncate text-lavender-dim">{course.title}</span>
                    {course.short ? <Badge tone="pink">short</Badge> : null}
                  </span>
                  <span className="shrink-0 tabular-nums text-lavender">
                    {course.percent}% · {course.present + course.late}/{course.held}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-carbon/10">
                  <div
                    className={`h-full rounded-full ${course.short ? 'bg-pink' : 'bg-carbon'}`}
                    style={{ width: `${Math.min(100, course.percent)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(dropping)}
        title="Drop this course?"
        description={
          dropping
            ? `${dropping.course.code} — ${dropping.course.title}. The seat goes to the first waitlisted student.`
            : ''
        }
        confirmLabel="Drop course"
        tone="danger"
        pending={drop.isPending}
        onConfirm={() => dropping && drop.mutate(dropping.id)}
        onCancel={() => setDropping(null)}
      />
    </div>
  )
}
