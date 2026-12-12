import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  LockKeyhole,
  Search,
  Users,
} from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Course, CourseListResponse, DropResponse, RegisterResponse } from '@/types/registration'

export function RegistrationPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [dropping, setDropping] = useState<Course | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.get<CourseListResponse>('/courses?pageSize=50'),
    staleTime: 5_000,
  })

  const register = useMutation({
    mutationFn: (course: Course) =>
      api.post<RegisterResponse>('/registrations', { courseId: course.id }),
    onSuccess: (response) => {
      toast.show(response.message, response.status === 'registered' ? 'success' : 'info')
      void queryClient.invalidateQueries({ queryKey: ['courses'] })
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
    onSettled: () => setPendingId(null),
  })

  const drop = useMutation({
    mutationFn: (registrationId: string) =>
      api.delete<DropResponse>(`/registrations/${registrationId}`),
    onSuccess: (response) => {
      toast.show(response.message, 'success')
      setDropping(null)
      void queryClient.invalidateQueries({ queryKey: ['courses'] })
      void queryClient.invalidateQueries({ queryKey: ['my-registrations'] })
    },
    onError: (cause) => {
      toast.show(errorMessage(cause), 'error')
      setDropping(null)
    },
  })

  /**
   * The course list returns the student's status, not the registration id.
   * Drop by looking the id up from the my-registrations cache list.
   */
  const my = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () =>
      api.get<{ data: { id: string; course: { id: string } }[] }>('/registrations/my'),
    staleTime: 2_000,
  })

  function coursesRegistrationId(courseId: string) {
    return my.data?.data.find((row) => row.course.id === courseId)?.id ?? null
  }

  const courses = useMemo(() => {
    const rows = data?.data ?? []
    const term = search.trim().toLowerCase()
    return rows.filter((course) => {
      if (onlyAvailable && course.remainingSeats === 0 && course.myStatus !== 'registered') return false
      if (!term) return true
      return (
        course.code.toLowerCase().includes(term) || course.title.toLowerCase().includes(term)
      )
    })
  }, [data?.data, onlyAvailable, search])

  const window = data?.meta.window
  const windowOpen = Boolean(
    window?.isOpen && new Date(window.startTime) <= new Date() && new Date(window.endTime) >= new Date(),
  )
  const credits = data?.meta.creditHours ?? 0
  const maxCredits = data?.meta.maxCreditHours ?? 18

  return (
    <div className="pt-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl font-semibold text-ice">Course registration</h1>
        <p className="text-xs text-lavender">
          Semester {window?.semester ?? 5} · seats are claimed atomically, so nobody can take your place twice.
        </p>
      </div>

      {window ? (
        <Card className="mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'grid size-9 shrink-0 place-items-center rounded-control ring-1 ring-inset',
                windowOpen ? 'bg-cyan/10 text-cyan ring-cyan/30' : 'bg-pink/10 text-pink ring-pink/30',
              )}
            >
              {windowOpen ? <Clock className="size-4" /> : <LockKeyhole className="size-4" />}
            </span>
            <div>
              <p className="text-sm font-semibold text-ice">
                {windowOpen ? 'Registration is open' : 'Registration is closed'}
              </p>
              <p className="text-[0.6875rem] text-lavender-dim">
                {formatDate(window.startTime)} to {formatDate(window.endTime)}
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[0.6875rem] text-lavender-dim">Credit hours</p>
            <p className="text-sm font-semibold text-ice">
              {credits} / {maxCredits}
            </p>
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10 sm:w-32">
              <div
                className="h-full rounded-full bg-gradient-to-r from-neon to-pink"
                style={{ width: `${Math.min(100, (credits / maxCredits) * 100)}%` }}
              />
            </div>
          </div>
        </Card>
      ) : null}

      {!window ? (
        <Alert tone="info" title="No registration window yet" className="mt-4">
          The administration has not opened a registration window for your semester.
        </Alert>
      ) : null}

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-lavender-dim" />
          <input
            id="course-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by course code or title…"
            className="h-10 w-full rounded-control border border-line bg-void/50 pl-9 pr-3 text-xs text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/50 focus:ring-2 focus:ring-neon/20"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyAvailable((value) => !value)}
          aria-pressed={onlyAvailable}
          className={cn(
            'h-10 shrink-0 rounded-control border px-3 text-[0.6875rem] font-medium transition',
            onlyAvailable
              ? 'border-neon/40 bg-neon/15 text-[#e4b8ff]'
              : 'border-line bg-white/[0.03] text-lavender hover:text-ice',
          )}
        >
          Only courses with free seats
        </button>
      </div>

      {isError ? (
        <div className="mt-4">
          <Alert tone="error" title="Courses did not load">
            {errorMessage(error)}
          </Alert>
          <Button variant="soft" size="sm" className="mt-3" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : null}

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {isPending
          ? Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="p-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-3 w-48" />
                <Skeleton className="mt-4 h-8 w-full" />
              </Card>
            ))
          : courses.map((course) => {
              const full = course.remainingSeats === 0
              const busy = register.isPending && pendingId === course.id
              const seatPercent = Math.min(
                100,
                Math.round((course.enrolledCount / Math.max(1, course.totalSeats)) * 100),
              )

              return (
                <Card key={course.id} className="flex flex-col p-4 transition hover:border-line-strong">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-semibold text-ice">{course.code}</p>
                        <Badge tone="neutral">{course.creditHours} cr</Badge>
                        {course.myStatus === 'registered' ? <Badge tone="cyan">Registered</Badge> : null}
                        {course.myStatus === 'waitlisted' ? (
                          <Badge tone="amber">Waitlist #{course.waitlistPosition}</Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-lavender">{course.title}</p>
                      <p className="mt-0.5 text-[0.625rem] text-lavender-dim">{course.department}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-[0.6875rem] text-lavender">
                      <Users className="size-3.5" />
                      <span className="tabular-nums">
                        {course.enrolledCount}/{course.totalSeats}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[0.625rem]">
                      <span className={full ? 'text-[#ffb4c7]' : 'text-lavender-dim'}>
                        {full ? 'Course full' : `${course.remainingSeats} seats free`}
                      </span>
                      <span className="text-lavender-dim">{seatPercent}% filled</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={cn(
                          'h-full rounded-full transition-[width] duration-500',
                          full ? 'bg-pink' : 'bg-gradient-to-r from-neon to-magenta',
                        )}
                        style={{ width: `${seatPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    {course.myStatus === 'registered' ? (
                      <>
                        <Button
                          variant="soft"
                          size="sm"
                          className="flex-1"
                          onClick={() => setDropping(course)}
                        >
                          Drop course
                        </Button>
                        <span className="inline-flex items-center gap-1 text-[0.625rem] text-cyan">
                          <CheckCircle2 className="size-3.5" /> Seat confirmed
                        </span>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={!windowOpen || busy || course.myStatus === 'waitlisted'}
                        onClick={() => {
                          setPendingId(course.id)
                          register.mutate(course)
                        }}
                      >
                        {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
                        {course.myStatus === 'waitlisted'
                          ? 'On waitlist'
                          : !windowOpen
                            ? 'Window closed'
                            : full
                              ? 'Join waitlist'
                              : 'Register'}
                      </Button>
                    )}
                    {full && !course.myStatus ? (
                      <span className="inline-flex items-center gap-1 text-[0.625rem] text-amber">
                        <AlertTriangle className="size-3" /> Waitlist
                      </span>
                    ) : null}
                  </div>
                </Card>
              )
            })}
      </div>

      {!isPending && courses.length === 0 ? (
        <div className="glass mt-3 flex flex-col items-center rounded-card px-6 py-12 text-center">
          <BookOpen className="size-5 text-magenta" />
          <p className="mt-2 text-sm font-semibold text-ice">No courses match</p>
          <p className="mt-1 text-xs text-lavender-dim">Clear the search or turn off the seat filter.</p>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(dropping)}
        title="Drop this course?"
        description={
          dropping
            ? `${dropping.code} — ${dropping.title}. The seat goes to the first waitlisted student.`
            : ''
        }
        confirmLabel="Drop course"
        tone="danger"
        pending={drop.isPending}
        onConfirm={() => {
          if (!dropping) return
          const registrationId = coursesRegistrationId(dropping.id)
          if (!registrationId) {
            toast.show('Reload the page and try again.', 'error')
            setDropping(null)
            return
          }
          drop.mutate(registrationId)
        }}
        onCancel={() => setDropping(null)}
      />
    </div>
  )
}
