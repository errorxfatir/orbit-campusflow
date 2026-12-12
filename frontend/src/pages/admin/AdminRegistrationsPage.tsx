import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Download, Users } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { api, errorMessage } from '@/lib/api'

type Row = {
  id: string
  status: 'registered' | 'waitlisted'
  waitlistPosition: number | null
  createdAt: string
  student: { name: string; rollNumber: string }
  course: { code: string; title: string; totalSeats: number; enrolledCount: number }
}

type Response = {
  data: Row[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}

export function AdminRegistrationsPage() {
  const [page, setPage] = useState(1)
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'registrations', page],
    queryFn: () => api.get<Response>(`/admin/registrations?page=${page}&pageSize=15`),
    placeholderData: keepPreviousData,
  })

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-ice">Registration reports</h1>
          <p className="mt-1 text-xs text-lavender">Every active registration and waitlist entry.</p>
        </div>
        <a
          href="/api/admin/registrations/export"
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-white/[0.04] px-3 text-[0.6875rem] font-semibold text-ice transition hover:bg-white/[0.08]"
        >
          <Download className="size-3.5" /> Export CSV
        </a>
      </div>

      <Card className="mt-4 overflow-hidden">
        {isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-5">
            <Alert tone="error" title="Registrations did not load">
              {errorMessage(error)}
            </Alert>
          </div>
        ) : data && data.data.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Users className="size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No registrations yet</p>
            <p className="mt-1 text-xs text-lavender-dim">Students appear here as soon as they register.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">
                    <th className="px-4 py-3 font-medium">Student</th>
                    <th className="px-4 py-3 font-medium">Course</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Seats</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.data.map((row) => (
                    <tr key={row.id} className="border-b border-line/60 last:border-0">
                      <td className="px-4 py-3">
                        <p className="text-ice">{row.student.name}</p>
                        <p className="text-[0.625rem] text-lavender-dim">{row.student.rollNumber}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-ice">{row.course.code}</p>
                        <p className="text-[0.625rem] text-lavender-dim">{row.course.title}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={row.status === 'registered' ? 'cyan' : 'amber'}>
                          {row.status === 'registered' ? 'Registered' : `Waitlist #${row.waitlistPosition}`}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-lavender">
                        {row.course.enrolledCount}/{row.course.totalSeats}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data ? (
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[0.6875rem] text-lavender-dim">
                <span>
                  {data.meta.total} entries · page {data.meta.page} of {data.meta.totalPages}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={data.meta.page <= 1}
                    className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="size-3.5" /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.min(data.meta.totalPages, value + 1))}
                    disabled={data.meta.page >= data.meta.totalPages}
                    className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 disabled:opacity-40"
                  >
                    Next <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </Card>
    </div>
  )
}
