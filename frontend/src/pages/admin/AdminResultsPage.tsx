import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, GraduationCap, Loader2, Send } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'

type ExamRow = {
  id: string
  title: string
  online: boolean
  isResultPublished: boolean
  course: { code: string }
}

type ResultRow = {
  id: string
  marks: number
  totalMarks: number
  grade: string
  student: { name: string; rollNumber: string }
  exam: { title: string; course: { code: string } }
}

type ResultsResponse = {
  data: ResultRow[]
  summary: { count: number; average: number; highest: number; lowest: number }
}

export function AdminResultsPage() {
  const queryClient = useQueryClient()
  const toast = useToast()

  const exams = useQuery({
    queryKey: ['admin', 'exams'],
    queryFn: () => api.get<{ data: ExamRow[] }>('/admin/exams'),
  })

  const results = useQuery({
    queryKey: ['admin', 'results'],
    queryFn: () => api.get<ResultsResponse>('/admin/results'),
  })

  const publish = useMutation({
    mutationFn: (payload: { examId: string; published: boolean }) =>
      api.patch('/admin/results/publish', payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'exams'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'results'] })
      toast.show(variables.published ? 'Results published to students.' : 'Results hidden.', 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const onlineExams = exams.data?.data.filter((exam) => exam.online) ?? []

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-ice">Results</h1>
          <p className="mt-1 text-xs text-lavender">
            Publish graded online exams. Students see a result only after publication.
          </p>
        </div>
        <a
          href="/api/admin/results/export"
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white/[0.04] px-3 text-[0.6875rem] font-semibold text-ice transition hover:bg-white/[0.08]"
        >
          <Download className="size-3.5" /> Export CSV
        </a>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Results', value: results.data?.summary.count ?? 0 },
          { label: 'Average', value: results.data?.summary.average ?? 0 },
          { label: 'Highest', value: results.data?.summary.highest ?? 0 },
          { label: 'Lowest', value: results.data?.summary.lowest ?? 0 },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">{item.label}</p>
            <p className="mt-1.5 font-display text-xl font-semibold text-ice">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-4 space-y-2.5">
        {exams.isPending ? (
          <Skeleton className="h-20 rounded-card" />
        ) : onlineExams.length === 0 ? (
          <Card className="flex flex-col items-center px-6 py-12 text-center">
            <GraduationCap className="size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No online exams</p>
            <p className="mt-1 text-xs text-lavender-dim">
              Results appear after students submit an online exam.
            </p>
          </Card>
        ) : (
          onlineExams.map((exam) => (
            <Card key={exam.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-semibold text-ice">{exam.course.code}</p>
                <p className="text-xs text-lavender">{exam.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={exam.isResultPublished ? 'cyan' : 'neutral'}>
                  {exam.isResultPublished ? 'Published' : 'Hidden'}
                </Badge>
                <Button
                  size="sm"
                  variant={exam.isResultPublished ? 'soft' : 'primary'}
                  disabled={publish.isPending}
                  onClick={() => publish.mutate({ examId: exam.id, published: !exam.isResultPublished })}
                >
                  {publish.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                  {exam.isResultPublished ? 'Hide results' : 'Publish results'}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {results.isError ? (
        <Alert tone="error" title="Results did not load" className="mt-3">
          {errorMessage(results.error)}
        </Alert>
      ) : null}
    </div>
  )
}
