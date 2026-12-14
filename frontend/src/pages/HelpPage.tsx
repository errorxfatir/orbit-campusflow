import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, LifeBuoy, Loader2, Send } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { noticeAge } from '@/hooks/useNotices'
import type { HelpResponse } from '@/types/portal'

/** A question to the campus office, and the answers that came back. */
export function HelpPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['help', 'my'],
    queryFn: () => api.get<HelpResponse>('/help/my'),
  })

  const send = useMutation({
    mutationFn: () =>
      api.post<{ message: string }>('/help', { subject: subject.trim(), body: body.trim() }),
    onSuccess: (response) => {
      toast.show(response.message, 'success')
      setSubject('')
      setBody('')
      queryClient.invalidateQueries({ queryKey: ['help', 'my'] })
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const canSend = subject.trim().length >= 4 && body.trim().length >= 10 && !send.isPending

  return (
    <div className="pt-4">
      <div>
        <h1 className="font-display text-xl text-ice">Help and contact</h1>
        <p className="mt-1 text-xs text-lavender">
          Send a question to the campus office. The answer appears here and in your notices.
        </p>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <Card className="p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ice">New question</h2>
          <form
            className="mt-3 space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (canSend) send.mutate()
            }}
          >
            <Field
              id="help-subject"
              label="Subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Fee challan shows the old amount"
              maxLength={120}
              required
            />
            <div>
              <label htmlFor="help-body" className="mb-1.5 block text-xs font-medium text-lavender">
                Your question
              </label>
              <textarea
                id="help-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={4}
                maxLength={1200}
                required
                placeholder="Explain what you need. Add the course code or challan number if it helps."
                className="w-full rounded-control border border-line bg-void/60 px-3.5 py-3 text-sm text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/60 focus:ring-2 focus:ring-neon/20"
              />
              <p className="mt-1.5 text-[0.6875rem] text-lavender-dim">{body.length} of 1200 characters.</p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-[0.625rem] text-lavender-dim">
                The office answers in the order the questions arrive.
              </p>
              <Button type="submit" size="sm" disabled={!canSend}>
                {send.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                Send question
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ice">Your questions</h2>
            {data ? (
              <span className="text-[0.625rem] text-lavender-dim">
                {data.openCount} waiting for an answer
              </span>
            ) : null}
          </div>

          {isPending ? (
            <div className="mt-3 space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="mt-3">
              <Alert tone="error" title="Your questions did not load">
                {errorMessage(error)}
              </Alert>
            </div>
          ) : data && data.data.length === 0 ? (
            <div className="mt-6 flex flex-col items-center text-center">
              <LifeBuoy className="size-5 text-magenta" />
              <p className="mt-2 text-sm font-semibold text-ice">No questions yet</p>
              <p className="mt-1 text-xs text-lavender-dim">Ask about fees, courses, exams or documents.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {data?.data.map((item) => (
                <li key={item.id} className="rounded-card border border-line p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.8125rem] font-semibold text-ice">{item.subject}</p>
                    <Badge tone={item.status === 'answered' ? 'cyan' : 'amber'}>{item.status}</Badge>
                    <span className="font-mono text-[0.5625rem] uppercase tracking-wide text-lavender-dim">
                      {noticeAge(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-lavender">{item.body}</p>

                  {item.reply ? (
                    <div className="mt-2 rounded-control border-l-2 border-neon bg-carbon/[0.03] px-3 py-2">
                      <p className="flex items-center gap-1.5 text-[0.5625rem] uppercase tracking-wide text-lavender-dim">
                        <CheckCircle2 className="size-3 text-cyan" /> Campus office
                        {item.repliedAt ? ` · ${formatDateTime(item.repliedAt)}` : ''}
                      </p>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ice">{item.reply}</p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
