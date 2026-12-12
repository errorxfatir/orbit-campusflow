import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CalendarDays, Loader2, Plus, UploadCloud } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatExamDate } from '@/lib/format'

type ExamRow = {
  id: string
  title: string
  type: 'midterm' | 'final'
  date: string
  startTime: string
  durationMinutes: number
  room: string
  totalMarks: number
  isDateSheetPublished: boolean
  isResultPublished: boolean
  revised: boolean
  online: boolean
  questionCount: number
  course: { code: string; title: string; semester: number }
  clashes: { message: string }[]
}

type Response = { data: ExamRow[]; clashes: { message: string }[] }

type CourseOption = {
  id: string
  code: string
  title: string
  semester: number
}

const emptyExam = {
  courseId: '',
  title: '',
  type: 'midterm' as 'midterm' | 'final',
  date: '',
  startTime: '09:00',
  durationMinutes: '120',
  room: '',
  totalMarks: '50',
}

export function AdminExamsPage() {
  const queryClient = useQueryClient()
  const toast = useToast()

  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(emptyExam)

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'exams'],
    queryFn: () => api.get<Response>('/admin/exams'),
  })

  const courses = useQuery({
    queryKey: ['admin', 'courses', 'options'],
    queryFn: () =>
      api.get<{ data: CourseOption[] }>('/admin/courses?pageSize=50').then((res) => res.data),
  })

  const createExam = useMutation({
    mutationFn: () =>
      api.post('/admin/exams', {
        courseId: form.courseId,
        title: form.title.trim(),
        type: form.type,
        date: form.date,
        startTime: form.startTime,
        durationMinutes: Number(form.durationMinutes),
        room: form.room.trim(),
        totalMarks: Number(form.totalMarks),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
      toast.show('Exam added to the schedule.', 'success')
      setCreating(false)
      setForm(emptyExam)
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const publish = useMutation({
    mutationFn: (published: boolean) =>
      api.patch<{ updated: number }>('/admin/datesheet/publish', { semester: 5, published }),
    onSuccess: (_response, published) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
      toast.show(published ? 'Date sheet published to students.' : 'Date sheet hidden.', 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const published = data?.data.some((exam) => exam.isDateSheetPublished) ?? false
  const clashCount = data?.clashes.length ?? 0

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-ice">Exams and date sheet</h1>
          <p className="mt-1 text-xs text-lavender">
            Publishing runs the clash check. A clash keeps the date sheet hidden.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="soft" size="md" onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New exam
          </Button>
          <Button
            onClick={() => publish.mutate(!published)}
            disabled={publish.isPending || (clashCount > 0 && !published)}
            variant={published ? 'soft' : 'primary'}
          >
            {publish.isPending ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
            {published ? 'Hide date sheet' : 'Publish date sheet'}
          </Button>
        </div>
      </div>

      {clashCount > 0 ? (
        <Alert tone="error" title={`${clashCount} clash${clashCount === 1 ? '' : 'es'} detected`} className="mt-4">
          {data?.clashes.map((clash) => clash.message).join(' ')} Fix the entries before publishing.
        </Alert>
      ) : (
        <Alert tone="success" title="No clashes" className="mt-4">
          Rooms and student groups are clear. The date sheet can be published.
        </Alert>
      )}

      <div className="mt-4 space-y-2.5">
        {isPending ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="p-4">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="mt-2 h-3 w-64" />
            </Card>
          ))
        ) : isError ? (
          <Card className="p-4">
            <p className="text-xs text-[#ffb4c7]">{errorMessage(error)}</p>
          </Card>
        ) : (
          data?.data.map((exam) => (
            <Card key={exam.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-semibold text-ice">
                      {exam.course.code} · {exam.title}
                    </p>
                    <Badge tone="violet">{exam.type}</Badge>
                    {exam.online ? <Badge tone="cyan">Online · {exam.questionCount} Q</Badge> : null}
                    {exam.revised ? <Badge tone="amber">Revised</Badge> : null}
                    {exam.isResultPublished ? <Badge tone="cyan">Results published</Badge> : null}
                  </div>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] text-lavender">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3" /> {formatExamDate(exam.date)} · {exam.startTime}
                    </span>
                    <span>{exam.durationMinutes} min</span>
                    <span>{exam.room}</span>
                    <span>{exam.totalMarks} marks</span>
                  </p>
                </div>
                {exam.clashes.length > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-pink/12 px-2.5 py-1 text-[0.625rem] font-semibold text-[#ffb4c7] ring-1 ring-inset ring-pink/25">
                    <AlertTriangle className="size-3" /> Clash
                  </span>
                ) : null}
              </div>
              {exam.clashes.length > 0 ? (
                <p className="mt-2 text-[0.625rem] text-[#ffb4c7]">{exam.clashes.map((c) => c.message).join(' ')}</p>
              ) : null}
            </Card>
          ))
        )}
      </div>

      <p className="mt-3 text-[0.625rem] text-lavender-dim">
        A new exam is saved even while the date sheet is hidden. Publishing runs the clash check again.
      </p>

      <Modal
        open={creating}
        title="New exam"
        description="Room and time are checked against the existing schedule before saving."
        onClose={() => setCreating(false)}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => createExam.mutate()} disabled={createExam.isPending}>
              {createExam.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Add exam
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="exam-course" className="mb-1.5 block text-xs font-medium text-lavender">
              Course
            </label>
            <select
              id="exam-course"
              value={form.courseId}
              onChange={(event) => setForm({ ...form, courseId: event.target.value })}
              required
              className="h-11 w-full rounded-control border border-line bg-void/60 px-3 text-sm text-ice outline-none focus:border-neon/60"
            >
              <option value="">Select a course</option>
              {courses.data?.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} · {course.title}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Field
              id="exam-title"
              label="Exam title"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Operating Systems — Final"
              required
            />
          </div>
          <div>
            <label htmlFor="exam-type" className="mb-1.5 block text-xs font-medium text-lavender">
              Type
            </label>
            <select
              id="exam-type"
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value as 'midterm' | 'final' })}
              className="h-11 w-full rounded-control border border-line bg-void/60 px-3 text-sm text-ice outline-none focus:border-neon/60"
            >
              <option value="midterm">Midterm</option>
              <option value="final">Final</option>
            </select>
          </div>
          <Field
            id="exam-room"
            label="Room"
            value={form.room}
            onChange={(event) => setForm({ ...form, room: event.target.value })}
            placeholder="Exam Hall 1"
            required
          />
          <Field
            id="exam-date"
            label="Date"
            type="date"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
            required
          />
          <Field
            id="exam-time"
            label="Start time"
            type="time"
            value={form.startTime}
            onChange={(event) => setForm({ ...form, startTime: event.target.value })}
            required
          />
          <Field
            id="exam-duration"
            label="Duration (minutes)"
            type="number"
            min={5}
            max={300}
            value={form.durationMinutes}
            onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })}
            required
          />
          <Field
            id="exam-marks"
            label="Total marks"
            type="number"
            min={1}
            max={200}
            value={form.totalMarks}
            onChange={(event) => setForm({ ...form, totalMarks: event.target.value })}
            required
          />
        </div>
      </Modal>
    </div>
  )
}
