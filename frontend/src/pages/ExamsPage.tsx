import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Clock, FileText, ShieldAlert } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { api, errorMessage } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ExamListResponse } from '@/types/academics'

export function ExamsPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['exams'],
    queryFn: () => api.get<ExamListResponse>('/exams'),
  })

  return (
    <div className="pt-4">
      <div>
        <h1 className="font-display text-xl font-semibold text-ice">Exams</h1>
        <p className="text-xs text-lavender">
          Online papers for your registered courses. The server keeps the timer, so a refresh is safe.
        </p>
      </div>

      {data && !data.feePaid ? (
        <Alert tone="error" title="Exam entry blocked: fee unpaid" className="mt-4">
          Pay your challan to unlock your online exams.
        </Alert>
      ) : null}

      <div className="mt-4 space-y-2.5">
        {isPending ? (
          Array.from({ length: 2 }).map((_, index) => (
            <Card key={index} className="p-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-2 h-3 w-56" />
            </Card>
          ))
        ) : isError ? (
          <Card className="p-4">
            <p className="text-xs text-[#ffb4c7]">{errorMessage(error)}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-semibold text-[#e4b8ff]"
            >
              Try again
            </button>
          </Card>
        ) : data?.data.length === 0 ? (
          <div className="glass rounded-card px-6 py-12 text-center">
            <FileText className="mx-auto size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No online exams yet</p>
            <p className="mt-1 text-xs text-lavender-dim">
              Your teachers publish online papers here when their window opens.
            </p>
          </div>
        ) : (
          data?.data.map((exam) => (
            <Card key={exam.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-neon/12 text-[#e4b8ff] ring-1 ring-inset ring-neon/25">
                <FileText className="size-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-semibold text-ice">{exam.courseCode}</p>
                  <Badge tone="neutral">{exam.questionCount} questions</Badge>
                  <Badge tone="violet">{exam.durationMinutes} min</Badge>
                  {exam.attempt?.status === 'submitted' || exam.attempt?.status === 'auto_submitted' ? (
                    <Badge tone="cyan">
                      {exam.attempt.status === 'auto_submitted' ? 'Auto-submitted' : 'Submitted'}
                    </Badge>
                  ) : null}
                </div>
                <p className="truncate text-xs text-lavender">{exam.title}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.625rem] text-lavender-dim">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3" />
                    {exam.opensAt && exam.closesAt
                      ? `${formatDateTime(exam.opensAt)} → ${formatDateTime(exam.closesAt)}`
                      : 'Window not set'}
                  </span>
                  <span>{exam.totalMarks} marks</span>
                </p>
              </div>

              <div className="shrink-0 sm:text-right">
                {exam.attempt && exam.attempt.status !== 'in_progress' ? (
                  <p className="text-xs font-semibold text-ice">
                    Score {exam.attempt.score ?? 0}/{exam.totalMarks}
                  </p>
                ) : exam.canTake || exam.attempt?.status === 'in_progress' ? (
                  <Link
                    to={`/exams/${exam.id}/take`}
                    className="inline-flex items-center gap-1 rounded-control bg-gradient-to-r from-neon to-pink px-3 py-2 text-[0.6875rem] font-semibold text-white transition hover:brightness-110"
                  >
                    {exam.attempt?.status === 'in_progress' ? 'Resume exam' : 'Take exam'}
                    <ArrowRight className="size-3.5" />
                  </Link>
                ) : (
                  <p className="inline-flex items-center gap-1 text-[0.625rem] text-lavender-dim">
                    <ShieldAlert className="size-3" /> {exam.reason}
                  </p>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <p className={cn('mt-4 text-[0.625rem] text-lavender-dim')}>
        Correct answers never reach your browser before you submit. Your start time is stored on the server.
      </p>
    </div>
  )
}
