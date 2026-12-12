import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { ExamStartResponse, ExamSubmitResponse } from '@/types/academics'

type Answer = { questionId: string; choice: number }

export function TakeExamPage() {
  const { examId = '' } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState<ExamStartResponse | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [result, setResult] = useState<ExamSubmitResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const submittedRef = useRef(false)

  const start = useMutation({
    mutationFn: () => api.post<ExamStartResponse>(`/exams/${examId}/start`),
    onSuccess: (data) => {
      setSession(data)
      const restored: Record<string, number> = {}
      for (const answer of data.answers as Answer[]) restored[answer.questionId] = answer.choice
      setAnswers(restored)
      const remaining = Math.max(0, Math.floor((new Date(data.deadline).getTime() - Date.now()) / 1000))
      setSecondsLeft(remaining)
    },
    onError: (cause) => setError(errorMessage(cause)),
  })

  useEffect(() => {
    start.mutate()
    // Start once per exam id; starting again would return the same attempt anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId])

  const submit = useMutation({
    mutationFn: (payload: Answer[]) =>
      api.post<ExamSubmitResponse>(`/exams/${examId}/submit`, { answers: payload }),
    onSuccess: (data) => setResult(data),
    onError: (cause) => {
      const message = errorMessage(cause)
      setError(message)
      if (message.toLowerCase().includes('deadline')) {
        navigate('/exams', { replace: true })
      }
    },
  })

  const answerList = useMemo<Answer[]>(
    () => Object.entries(answers).map(([questionId, choice]) => ({ questionId, choice })),
    [answers],
  )

  const doSubmit = useCallback(
    (auto = false) => {
      if (submittedRef.current) return
      submittedRef.current = true
      setConfirming(false)
      submit.mutate(auto ? answerList : answerList)
    },
    [answerList, submit],
  )

  useEffect(() => {
    if (secondsLeft === null || result) return
    if (secondsLeft <= 0) {
      doSubmit(true)
      return
    }
    const id = window.setTimeout(() => setSecondsLeft((value) => (value === null ? null : value - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [secondsLeft, result, doSubmit])

  // Save answers as the student works, with a short debounce.
  useEffect(() => {
    if (!session || result || answerList.length === 0) return
    const id = window.setTimeout(() => {
      setSaving(true)
      api
        .patch(`/exams/attempts/${session.attemptId}/answers`, { answers: answerList })
        .catch(() => undefined)
        .finally(() => setSaving(false))
    }, 900)
    return () => window.clearTimeout(id)
  }, [answers, session, result, answerList])

  const question = session?.questions[index]
  const total = session?.questions.length ?? 0
  const answered = answerList.length

  if (result) {
    const percent = result.percent
    return (
      <div className="grid min-h-dvh place-items-center bg-void px-4">
        <div className="glass w-full max-w-md rounded-panel p-7 text-center">
          <CheckCircle2 className="mx-auto size-8 text-cyan" />
          <h1 className="mt-3 font-display text-xl font-semibold text-ice">Exam submitted</h1>
          <p className="mt-1 text-xs text-lavender">
            {result.status === 'auto_submitted' ? 'Time ended, so Orbit submitted your saved answers.' : 'Your answers are safe.'}
          </p>
          <p className="mt-5 font-display text-4xl font-semibold text-gradient">
            {result.score}/{result.totalMarks}
          </p>
          <p className="mt-1 text-sm text-lavender">
            {percent}% · Grade {result.grade.grade}
          </p>
          <p className="mt-3 text-[0.6875rem] text-lavender-dim">
            Results appear on My Results after the teacher publishes them.
          </p>
          <Button className="mt-5 w-full" onClick={() => navigate('/results')}>
            Open My Results
          </Button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-void px-4">
        <div className="glass w-full max-w-md rounded-panel p-6">
          <Alert tone="error" title="Cannot open this exam">
            {error}
          </Alert>
          <Button variant="soft" className="mt-4 w-full" onClick={() => navigate('/exams')}>
            Back to exams
          </Button>
        </div>
      </div>
    )
  }

  if (start.isPending || !session) {
    return (
      <div className="grid min-h-dvh place-items-center bg-void">
        <div className="flex flex-col items-center gap-3">
          <OrbitMark className="size-9 animate-breathe" />
          <p className="text-xs text-lavender-dim">Opening your paper…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-void">
      <header className="sticky top-0 z-30 border-b border-line bg-void/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-[0.8125rem] font-semibold text-ice">
              {session.exam.courseCode} · {session.exam.title}
            </p>
            <p className="text-[0.625rem] text-lavender-dim">
              {answered}/{total} answered · answers save automatically
            </p>
          </div>

          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums ring-1 ring-inset',
              (secondsLeft ?? 0) < 60
                ? 'bg-pink/15 text-[#ffb4c7] ring-pink/30'
                : 'bg-white/[0.06] text-ice ring-white/10',
            )}
            role="timer"
            aria-live="off"
          >
            <Clock className="size-3.5" />
            {secondsLeft === null
              ? '—'
              : `${Math.floor(secondsLeft / 60)
                  .toString()
                  .padStart(2, '0')}:${(secondsLeft % 60).toString().padStart(2, '0')}`}
          </div>

          <Button size="sm" onClick={() => setConfirming(true)} disabled={submit.isPending}>
            Submit
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-4 px-4 py-4 lg:grid-cols-[1fr_13rem]">
        <div className="glass rounded-card p-4 sm:p-5">
          <p className="text-[0.625rem] uppercase tracking-[0.16em] text-lavender-dim">
            Question {index + 1} of {total}
          </p>
          <h1 className="mt-2 text-base font-semibold leading-relaxed text-ice">{question?.text}</h1>

          <div className="mt-4 space-y-2" role="radiogroup" aria-label="Answers">
            {question?.options.map((option, choice) => {
              const selected = answers[question.id] === choice
              return (
                <label
                  key={option}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-control border px-3 py-2.5 text-sm transition',
                    selected
                      ? 'border-neon/50 bg-neon/10 text-ice'
                      : 'border-line bg-white/[0.02] text-lavender hover:border-line-strong hover:text-ice',
                  )}
                >
                  <input
                    type="radio"
                    name={question.id}
                    checked={selected}
                    onChange={() => setAnswers((current) => ({ ...current, [question.id]: choice }))}
                    className="size-4 accent-[#E02BFF]"
                  />
                  <span className="flex-1">{option}</span>
                </label>
              )
            })}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <Button
              variant="soft"
              size="sm"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
              disabled={index === 0}
            >
              <ChevronLeft className="size-3.5" /> Previous
            </Button>
            <span className="text-[0.625rem] text-lavender-dim">
              {saving ? 'Saving…' : 'All changes saved'}
            </span>
            <Button
              variant="soft"
              size="sm"
              onClick={() => setIndex((value) => Math.min(total - 1, value + 1))}
              disabled={index >= total - 1}
            >
              Next <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>

        <aside className="glass h-fit rounded-card p-4">
          <p className="text-[0.625rem] uppercase tracking-[0.14em] text-lavender-dim">Questions</p>
          <div className="mt-2 grid grid-cols-6 gap-1.5 lg:grid-cols-5">
            {session.questions.map((item, questionIndex) => {
              const isAnswered = answers[item.id] !== undefined
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(questionIndex)}
                  aria-label={`Question ${questionIndex + 1}${isAnswered ? ', answered' : ''}`}
                  aria-current={questionIndex === index ? 'true' : undefined}
                  className={cn(
                    'grid aspect-square place-items-center rounded-md text-[0.6875rem] font-semibold transition',
                    questionIndex === index
                      ? 'bg-gradient-to-br from-neon to-magenta text-white'
                      : isAnswered
                        ? 'bg-cyan/15 text-[#a8f7e9] ring-1 ring-inset ring-cyan/30'
                        : 'bg-white/[0.05] text-lavender ring-1 ring-inset ring-white/10',
                  )}
                >
                  {questionIndex + 1}
                </button>
              )
            })}
          </div>
          <p className="mt-3 flex items-center gap-1 text-[0.625rem] text-lavender-dim">
            <AlertCircle className="size-3" />
            Do not close this tab. Refreshing keeps your answers and timer.
          </p>
        </aside>
      </main>

      <ConfirmDialog
        open={confirming}
        title="Submit this exam?"
        description={`You answered ${answered} of ${total} questions. You cannot change answers after submission.`}
        confirmLabel="Submit exam"
        pending={submit.isPending}
        onConfirm={() => doSubmit(false)}
        onCancel={() => setConfirming(false)}
      />

      {submit.isPending ? (
        <div className="fixed inset-0 z-40 grid place-items-center bg-void/60 backdrop-blur-sm">
          <div className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs text-ice">
            <Loader2 className="size-3.5 animate-spin" /> Submitting…
          </div>
        </div>
      ) : null}
    </div>
  )
}
