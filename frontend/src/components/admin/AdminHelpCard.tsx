import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LifeBuoy, Loader2, Send } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { noticeAge } from '@/hooks/useNotices'

type Row = {
  id: string
  subject: string
  body: string
  reply: string | null
  status: 'open' | 'answered'
  createdAt: string
  student: { name: string; rollNumber: string; semester: number }
}

/** Questions students sent from the Help page. The office answers them here. */
export function AdminHelpCard() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [openId, setOpenId] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  const { data, isPending } = useQuery({
    queryKey: ['admin', 'help'],
    queryFn: () => api.get<{ data: Row[]; openCount: number }>('/admin/help'),
    staleTime: 20_000,
  })

  const send = useMutation({
    mutationFn: (id: string) => api.post<{ message: string }>(`/admin/help/${id}/reply`, { reply }),
    onSuccess: (response) => {
      toast.show(response.message, 'success')
      setOpenId(null)
      setReply('')
      queryClient.invalidateQueries({ queryKey: ['admin', 'help'] })
      queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const rows = data?.data ?? []

  return (
    <Card className="mt-3 p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-ice">
          <LifeBuoy className="size-4 text-lavender-dim" /> Help messages
        </p>
        {data ? (
          <Badge tone={data.openCount > 0 ? 'amber' : 'cyan'}>{data.openCount} open</Badge>
        ) : null}
      </div>

      {isPending ? (
        <Skeleton className="mt-2 h-10 w-full" />
      ) : rows.length === 0 ? (
        <p className="mt-2 text-xs text-lavender-dim">No student has asked a question yet.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {rows.slice(0, 5).map((row) => (
            <li key={row.id} className="rounded-control border border-line p-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-xs font-semibold text-ice">{row.subject}</p>
                <Badge tone={row.status === 'answered' ? 'cyan' : 'amber'}>{row.status}</Badge>
                <span className="font-mono text-[0.5625rem] uppercase tracking-wide text-lavender-dim">
                  {noticeAge(row.createdAt)}
                </span>
              </div>
              <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
                {row.student.name} · {row.student.rollNumber} · semester {row.student.semester}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-lavender">{row.body}</p>

              {row.reply ? (
                <p className="mt-1.5 border-l-2 border-neon pl-2 text-xs text-ice">{row.reply}</p>
              ) : openId === row.id ? (
                <div className="mt-1.5">
                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    rows={2}
                    maxLength={1200}
                    aria-label={`Reply to ${row.subject}`}
                    className="w-full rounded-control border border-line bg-void/60 px-2.5 py-2 text-xs text-ice outline-none focus:border-neon/60"
                  />
                  <div className="mt-1 flex justify-end gap-1.5">
                    <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      disabled={reply.trim().length < 2 || send.isPending}
                      onClick={() => send.mutate(row.id)}
                    >
                      {send.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                      Send reply
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(row.id)
                    setReply('')
                  }}
                  className="mt-1.5 text-[0.625rem] font-semibold text-[#94401f] hover:text-ice"
                >
                  Reply
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
