import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarClock, Loader2 } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Window } from '@/types/registration'

type Stats = { window: Window | null }

export function AdminWindowPage() {
  const queryClient = useQueryClient()
  const toast = useToast()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<Stats>('/admin/stats'),
  })

  const toggle = useMutation({
    mutationFn: (isOpen: boolean) =>
      api.patch<{ window: Window }>('/admin/window', { semester: 5, isOpen }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
      toast.show(`Registration is now ${response.window.isOpen ? 'open' : 'closed'}.`, 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const window = data?.window

  return (
    <div>
      <h1 className="font-display text-xl font-semibold text-ice">Registration window</h1>
      <p className="mt-1 text-xs text-lavender">
        Students can register only while the window is open and their fee is paid.
      </p>

      <Card className="mt-4 p-5">
        {isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64" />
          </div>
        ) : isError ? (
          <Alert tone="error" title="Window did not load">
            {errorMessage(error)}
          </Alert>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-control bg-neon/15 text-[#e4b8ff] ring-1 ring-inset ring-neon/30">
                  <CalendarClock className="size-4" />
                </span>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-ice">
                    Semester {window?.semester ?? 5}
                    <Badge tone={window?.isOpen ? 'cyan' : 'pink'}>
                      {window?.isOpen ? 'Open' : 'Closed'}
                    </Badge>
                  </p>
                  <p className="text-[0.6875rem] text-lavender-dim">
                    {window ? `${formatDate(window.startTime)} → ${formatDate(window.endTime)}` : 'Not configured'}
                  </p>
                </div>
              </div>

              <Button
                onClick={() => toggle.mutate(!window?.isOpen)}
                disabled={toggle.isPending}
                variant={window?.isOpen ? 'soft' : 'primary'}
                className={window?.isOpen ? 'text-[#ffb4c7] ring-pink/25' : ''}
              >
                {toggle.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                {window?.isOpen ? 'Close registration' : 'Open registration'}
              </Button>
            </div>

            <div className="mt-4 rounded-control bg-white/[0.03] px-3.5 py-3 text-[0.6875rem] leading-relaxed text-lavender-dim">
              Closing the window blocks new registrations and drops immediately on the server. Opening it keeps
              existing records and lets students change their courses.
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
