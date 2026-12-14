import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Loader2, Pencil, Plus, Search } from 'lucide-react'
import { CourseTimetablePanel } from '@/components/admin/CourseTimetablePanel'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'

type Course = {
  id: string
  code: string
  title: string
  creditHours: number
  semester: number
  department: string
  totalSeats: number
  enrolledCount: number
}

type Response = {
  data: Course[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}

type FormState = {
  code: string
  title: string
  creditHours: string
  semester: string
  department: string
  totalSeats: string
}

const empty: FormState = {
  code: '',
  title: '',
  creditHours: '3',
  semester: '5',
  department: 'Computer Science',
  totalSeats: '30',
}

export function AdminCoursesPage() {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Course | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState<FormState>(empty)
  const queryClient = useQueryClient()
  const toast = useToast()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'courses', query],
    queryFn: () => api.get<Response>(`/admin/courses?pageSize=50&q=${encodeURIComponent(query)}`),
    placeholderData: keepPreviousData,
  })

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        creditHours: Number(form.creditHours),
        semester: Number(form.semester),
        department: form.department.trim(),
        totalSeats: Number(form.totalSeats),
      }
      return editing
        ? api.patch(`/admin/courses/${editing.id}`, payload)
        : api.post('/admin/courses', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      toast.show(editing ? 'Course updated.' : 'Course created.', 'success')
      close()
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  function openCreate() {
    setForm(empty)
    setEditing(null)
    setCreating(true)
  }

  function openEdit(course: Course) {
    setForm({
      code: course.code,
      title: course.title,
      creditHours: String(course.creditHours),
      semester: String(course.semester),
      department: course.department,
      totalSeats: String(course.totalSeats),
    })
    setEditing(course)
    setCreating(true)
  }

  function close() {
    setCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl text-ice">Courses</h1>
          <p className="mt-1 text-xs text-lavender">
            Add courses, change seats and credits. Seats cannot drop below current enrolments.
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-lavender-dim" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search code or title"
              aria-label="Search courses"
              className="h-9 w-full rounded-control border border-line bg-void/60 pl-9 pr-3 text-xs text-ice outline-none placeholder:text-lavender-dim focus:border-neon/60"
            />
          </div>
          <Button size="sm" onClick={openCreate} className="h-9">
            <Plus className="size-3.5" /> New course
          </Button>
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-5">
            <Alert tone="error" title="Courses did not load">
              {errorMessage(error)}
            </Alert>
          </div>
        ) : data && data.data.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <BookOpen className="size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No course found</p>
            <p className="mt-1 text-xs text-lavender-dim">Clear the search or add a new course.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Semester</th>
                  <th className="px-4 py-3 text-right font-medium">Credits</th>
                  <th className="px-4 py-3 text-right font-medium">Seats</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((course) => (
                  <tr key={course.id} className="border-b border-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-ice">{course.code}</p>
                      <p className="text-[0.625rem] text-lavender-dim">{course.title}</p>
                    </td>
                    <td className="px-4 py-3 text-lavender">{course.semester}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-lavender">{course.creditHours}</td>
                    <td className="px-4 py-3 text-right">
                      <Badge
                        tone={
                          course.totalSeats > 0 && course.enrolledCount >= course.totalSeats
                            ? 'pink'
                            : course.enrolledCount / Math.max(1, course.totalSeats) > 0.8
                              ? 'amber'
                              : 'cyan'
                        }
                      >
                        {course.enrolledCount}/{course.totalSeats}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        aria-label={`Edit ${course.code}`}
                        className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 text-[0.625rem] font-semibold text-lavender transition hover:text-ice"
                      >
                        <Pencil className="size-3" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CourseTimetablePanel
        courses={(data?.data ?? []).map((course) => ({
          id: course.id,
          code: course.code,
          title: course.title,
        }))}
      />

      <Modal
        open={creating}
        title={editing ? `Edit ${editing.code}` : 'New course'}
        description={
          editing
            ? 'Changes apply to the next student request. Seats cannot drop below the enrolled count.'
            : 'The course code must be unique.'
        }
        onClose={close}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
              {editing ? 'Save changes' : 'Create course'}
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id="course-code"
            label="Course code"
            value={form.code}
            onChange={(event) => setForm({ ...form, code: event.target.value })}
            placeholder="CSC307"
            required
          />
          <Field
            id="course-credits"
            label="Credit hours"
            type="number"
            min={1}
            max={6}
            value={form.creditHours}
            onChange={(event) => setForm({ ...form, creditHours: event.target.value })}
            required
          />
          <div className="sm:col-span-2">
            <Field
              id="course-title"
              label="Title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Mobile Application Development"
              required
            />
          </div>
          <Field
            id="course-semester"
            label="Semester"
            type="number"
            min={1}
            max={12}
            value={form.semester}
            onChange={(event) => setForm({ ...form, semester: event.target.value })}
            required
          />
          <Field
            id="course-seats"
            label="Total seats"
            type="number"
            min={0}
            max={500}
            value={form.totalSeats}
            onChange={(event) => setForm({ ...form, totalSeats: event.target.value })}
            required
          />
          <div className="sm:col-span-2">
            <Field
              id="course-department"
              label="Department"
              value={form.department}
              onChange={(event) => setForm({ ...form, department: event.target.value })}
              required
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
