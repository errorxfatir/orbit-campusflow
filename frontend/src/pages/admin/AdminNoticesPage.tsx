import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Megaphone, Send, Trash2 } from 'lucide-react'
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

type Announcement = {
  id: string
  title: string
  body: string
  audience: 'all' | 'semester' | 'department'
  semester: number | null
  department: string | null
  authorName: string
  createdAt: string
  recipients: number
}

const inputClass =
  'h-11 w-full rounded-control border border-line bg-void/60 px-3.5 text-sm text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/60 focus:ring-2 focus:ring-neon/20'

/** Compose one notice for a group of students, and see what was sent before. */
export function AdminNoticesPage() {
  const queryClient = useQueryClient()
  const toast = useToast()

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState<Announcement['audience']>('all')
  const [semester, setSemester] = useState('1')
  const [department, setDepartment] = useState('Computer Science')

  const sent = useQuery({
    queryKey: ['admin', 'announcements'],
    queryFn: () => api.get<{ data: Announcement[] }>('/admin/announcements'),
  })

  const send = useMutation({
    mutationFn: () =>
      api.post<{ message: string }>('/admin/announcements', {
        title: title.trim(),
        body: body.trim(),
        audience,
        ...(audience === 'semester' ? { semester: Number(semester) } : {}),
        ...(audience === 'department' ? { department: department.trim() } : {}),
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] })
      queryClient.invalidateQueries({ queryKey: ['notices'] })
      toast.show(response.message, 'success')
      setTitle('')
      setBody('')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const remove = useMutation({
    mutationFn: (id: string) => api.delete<{ message: string }>(`/admin/announcements/${id}`),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] })
      queryClient.invalidateQueries({ queryKey: ['notices'] })
      toast.show(response.message, 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const canSend = title.trim().length >= 3 && body.trim().length >= 3 && !send.isPending

  return (
    <div>
      <div>
        <h1 className="font-display text-xl text-ice">Notices</h1>
        <p className="mt-1 text-xs text-lavender">
          Send one message to every student, a semester or a department. Each student gets it in
          their own notice list and bell.
        </p>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <Card className="p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ice">New notice</h2>

          <form
            className="mt-3 space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (canSend) send.mutate()
            }}
          >
            <Field
              id="notice-title"
              label="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Fee challan due date extended"
              required
              maxLength={120}
            />

            <div>
              <label htmlFor="notice-body" className="mb-1.5 block text-xs font-medium text-lavender">
                Message
              </label>
              <textarea
                id="notice-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={4}
                maxLength={600}
                required
                placeholder="The last date to pay the semester challan is now 20 January."
                className="w-full rounded-control border border-line bg-void/60 px-3.5 py-3 text-sm text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/60 focus:ring-2 focus:ring-neon/20"
              />
              <p className="mt-1.5 text-[0.6875rem] text-lavender-dim">{body.length} of 600 characters.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="notice-audience" className="mb-1.5 block text-xs font-medium text-lavender">
                  Send to
                </label>
                <select
                  id="notice-audience"
                  value={audience}
                  onChange={(event) => setAudience(event.target.value as Announcement['audience'])}
                  className={inputClass}
                >
                  <option value="all">Every student</option>
                  <option value="semester">One semester</option>
                  <option value="department">One department</option>
                </select>
              </div>

              {audience === 'semester' ? (
                <div>
                  <label htmlFor="notice-semester" className="mb-1.5 block text-xs font-medium text-lavender">
                    Semester
                  </label>
                  <select
                    id="notice-semester"
                    value={semester}
                    onChange={(event) => setSemester(event.target.value)}
                    className={inputClass}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => (
                      <option key={value} value={value}>
                        Semester {value}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {audience === 'department' ? (
                <Field
                  id="notice-department"
                  label="Department"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  required
                />
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-[0.625rem] text-lavender-dim">
                The notice cannot be edited after it is sent. You can remove it.
              </p>
              <Button type="submit" size="sm" disabled={!canSend}>
                {send.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                Send notice
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ice">Sent notices</h2>
            {sent.data ? (
              <span className="text-[0.625rem] text-lavender-dim">{sent.data.data.length} in total</span>
            ) : null}
          </div>

          {sent.isPending ? (
            <div className="mt-3 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
          ) : sent.isError ? (
            <div className="mt-3">
              <Alert tone="error" title="Sent notices did not load">
                {errorMessage(sent.error)}
              </Alert>
            </div>
          ) : sent.data && sent.data.data.length === 0 ? (
            <div className="mt-6 flex flex-col items-center text-center">
              <Megaphone className="size-5 text-magenta" />
              <p className="mt-2 text-sm font-semibold text-ice">Nothing sent yet</p>
              <p className="mt-1 text-xs text-lavender-dim">Your first notice will be listed here.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {sent.data?.data.map((item) => (
                <li key={item.id} className="rounded-card border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[0.8125rem] font-semibold text-ice">{item.title}</p>
                      <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-lavender-dim">
                        {item.body}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove.mutate(item.id)}
                      disabled={remove.isPending}
                      aria-label={`Remove notice ${item.title}`}
                      className="grid size-7 shrink-0 place-items-center rounded-full text-lavender-dim transition hover:bg-pink/10 hover:text-[#8c2a1e] disabled:opacity-40"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone={item.audience === 'all' ? 'violet' : 'neutral'}>
                      {item.audience === 'semester'
                        ? `Semester ${item.semester}`
                        : item.audience === 'department'
                          ? `Dept ${item.department}`
                          : 'Everyone'}
                    </Badge>
                    <Badge tone="cyan">{item.recipients} students</Badge>
                    <span className="font-mono text-[0.5625rem] uppercase tracking-wide text-lavender-dim" title={formatDateTime(item.createdAt)}>
                      {noticeAge(item.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
