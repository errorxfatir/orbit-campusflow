import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarCheck, Loader2, Plus, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'

const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const STATUSES = ['present', 'late', 'absent'] as const
type Status = (typeof STATUSES)[number]

type Session = {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
  room: string
  teacher: string
}

type ClassRow = { id: string; name: string; rollNumber: string; status: Status | null }

const emptyDraft = {
  dayOfWeek: '1',
  startTime: '09:00',
  endTime: '10:30',
  room: '',
  teacher: '',
}

function todayValue() {
  return new Date().toISOString().slice(0, 10)
}

/**
 * One course at a time: its weekly classes, and the attendance sheet for a day.
 * It sits under the course list, so the admin does not need another page.
 */
export function CourseTimetablePanel({
  courses,
}: {
  courses: { id: string; code: string; title: string }[]
}) {
  const toast = useToast()
  const queryClient = useQueryClient()
  // The course list arrives after the first render, so follow it when it comes.
  const [picked, setPicked] = useState('')
  const courseId = picked || courses[0]?.id || ''
  const [date, setDate] = useState(todayValue())
  const [draft, setDraft] = useState(emptyDraft)
  const [marks, setMarks] = useState<Record<string, Status>>({})

  useEffect(() => {
    setMarks({})
  }, [courseId, date])

  const sessions = useQuery({
    queryKey: ['admin', 'timetable', courseId],
    queryFn: () => api.get<{ data: Session[] }>(`/admin/timetable?courseId=${courseId}`),
    enabled: Boolean(courseId),
  })

  const sheet = useQuery({
    queryKey: ['admin', 'attendance', courseId, date],
    queryFn: () =>
      api.get<{ data: ClassRow[] }>(`/admin/attendance?courseId=${courseId}&date=${date}`),
    enabled: Boolean(courseId && date),
  })

  const addSession = useMutation({
    mutationFn: () =>
      api.post('/admin/timetable', {
        courseId,
        dayOfWeek: Number(draft.dayOfWeek),
        startTime: draft.startTime,
        endTime: draft.endTime,
        room: draft.room.trim(),
        teacher: draft.teacher.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'timetable'] })
      toast.show('Class added to the timetable.', 'success')
      setDraft({ ...emptyDraft, dayOfWeek: draft.dayOfWeek })
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const removeSession = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/timetable/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'timetable'] })
      toast.show('Class removed.', 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const save = useMutation({
    mutationFn: () =>
      api.post<{ message: string }>('/admin/attendance', {
        courseId,
        date,
        entries: Object.entries(marks).map(([studentId, status]) => ({ studentId, status })),
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'attendance'] })
      toast.show(response.message, 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const rows = (sheet.data?.data ?? []).map((row) => ({
    ...row,
    chosen: marks[row.id] ?? row.status ?? null,
  }))
  const marked = Object.keys(marks).length
  const canAdd = draft.room.trim().length > 0 && draft.teacher.trim().length > 1 && !addSession.isPending

  return (
    <Card className="mt-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ice">
            <CalendarCheck className="size-4 text-lavender-dim" /> Timetable and attendance
          </h2>
          <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
            Add weekly classes and mark a class list. Students see both on My courses.
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <select
            value={courseId}
            onChange={(event) => setPicked(event.target.value)}
            aria-label="Course"
            className="h-9 flex-1 rounded-control border border-line bg-void/60 px-2.5 text-xs text-ice outline-none focus:border-neon/60 sm:w-64"
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} · {course.title}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-label="Attendance date"
            className="h-9 rounded-control border border-line bg-void/60 px-2.5 text-xs text-ice outline-none focus:border-neon/60"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">Weekly classes</p>

          {sessions.isPending ? (
            <Skeleton className="mt-2 h-14 w-full" />
          ) : sessions.data && sessions.data.data.length === 0 ? (
            <p className="mt-2 text-xs text-lavender-dim">No class yet for this course.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {sessions.data?.data.map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-2 rounded-control border border-line px-2.5 py-1.5 text-xs"
                >
                  <span className="min-w-0">
                    <span className="font-medium text-ice">{DAY_LABELS[session.dayOfWeek]}</span>{' '}
                    <span className="text-lavender">
                      {session.startTime}–{session.endTime}
                    </span>{' '}
                    <span className="text-lavender-dim">· {session.room} · {session.teacher}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSession.mutate(session.id)}
                    disabled={removeSession.isPending}
                    aria-label={`Remove ${session.room} class`}
                    className="grid size-6 shrink-0 place-items-center rounded-full text-lavender-dim transition hover:bg-pink/10 hover:text-[#8c2a1e] disabled:opacity-40"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            className="mt-3 grid gap-2 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (canAdd) addSession.mutate()
            }}
          >
            <div>
              <label htmlFor="session-day" className="mb-1 block text-[0.625rem] text-lavender">
                Day
              </label>
              <select
                id="session-day"
                value={draft.dayOfWeek}
                onChange={(event) => setDraft({ ...draft, dayOfWeek: event.target.value })}
                className="h-9 w-full rounded-control border border-line bg-void/60 px-2.5 text-xs text-ice outline-none focus:border-neon/60"
              >
                {[1, 2, 3, 4, 5].map((day) => (
                  <option key={day} value={day}>
                    {DAY_LABELS[day]}
                  </option>
                ))}
              </select>
            </div>
            <Field
              id="session-room"
              label="Room"
              value={draft.room}
              onChange={(event) => setDraft({ ...draft, room: event.target.value })}
              placeholder="Lab 2"
              className="h-9 text-xs"
              required
            />
            <Field
              id="session-start"
              label="Start"
              type="time"
              value={draft.startTime}
              onChange={(event) => setDraft({ ...draft, startTime: event.target.value })}
              className="h-9 text-xs"
              required
            />
            <Field
              id="session-end"
              label="End"
              type="time"
              value={draft.endTime}
              onChange={(event) => setDraft({ ...draft, endTime: event.target.value })}
              className="h-9 text-xs"
              required
            />
            <div className="sm:col-span-2">
              <Field
                id="session-teacher"
                label="Teacher"
                value={draft.teacher}
                onChange={(event) => setDraft({ ...draft, teacher: event.target.value })}
                placeholder="Dr. Nadia Rehman"
                className="h-9 text-xs"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm" disabled={!canAdd}>
                {addSession.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                Add class
              </Button>
            </div>
          </form>
        </div>

        <div>
          <p className="text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">
            Attendance sheet · {date}
          </p>

          {sheet.isPending ? (
            <Skeleton className="mt-2 h-24 w-full" />
          ) : rows.length === 0 ? (
            <p className="mt-2 text-xs text-lavender-dim">
              No student is registered in this course yet.
            </p>
          ) : (
            <>
              <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto pr-1">
                {rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-1.5 rounded-control border border-line px-2.5 py-1.5"
                  >
                    <span className="min-w-0 text-xs">
                      <span className="block truncate text-ice">{row.name}</span>
                      <span className="text-[0.5625rem] text-lavender-dim">{row.rollNumber}</span>
                    </span>
                    <span className="flex shrink-0 gap-1">
                      {STATUSES.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setMarks((current) => {
                              const next = { ...current }
                              if (next[row.id] === status) delete next[row.id]
                              else next[row.id] = status
                              return next
                            })
                          }
                          aria-pressed={row.chosen === status}
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold capitalize ring-1 ring-inset transition',
                            row.chosen === status
                              ? status === 'absent'
                                ? 'bg-pink/15 text-[#8c2a1e] ring-pink/30'
                                : status === 'late'
                                  ? 'bg-amber/15 text-[#7a5a24] ring-amber/30'
                                  : 'bg-cyan/15 text-[#2f6149] ring-cyan/30'
                              : 'text-lavender-dim ring-line hover:text-ice',
                          )}
                        >
                          {status}
                        </button>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between gap-2">
                <Badge tone={marked ? 'violet' : 'neutral'}>{marked} marked now</Badge>
                <Button size="sm" onClick={() => save.mutate()} disabled={marked === 0 || save.isPending}>
                  {save.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  Save attendance
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}
