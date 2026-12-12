import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CalendarDays, Loader2, UploadCloud } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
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

export function AdminExamsPage() {
  const queryClient = useQueryClient()
  const toast = useToast()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'exams'],
    queryFn: () => api.get<Response>('/admin/exams'),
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
        <Button
          onClick={() => publish.mutate(!published)}
          disabled={publish.isPending || (clashCount > 0 && !published)}
          variant={published ? 'soft' : 'primary'}
        >
          {publish.isPending ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
          {published ? 'Hide date sheet' : 'Publish date sheet'}
        </Button>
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
        The seeded date sheet includes one deliberate room clash. Fix it in the database or by editing the exam
        entry, then publish.
      </p>
    </div>
  )
}
