import { useEffect, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Receipt,
  Search,
  ShieldX,
} from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDate, formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AdminChallan, ChallanStatus, Paginated } from '@/types/api'

const filters: { label: string; value: ChallanStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Unpaid', value: 'generated' },
  { label: 'Paid', value: 'paid' },
  { label: 'Rejected', value: 'rejected' },
]

const statusMeta = {
  generated: { label: 'Unpaid', tone: 'amber' as const },
  paid: { label: 'Paid', tone: 'cyan' as const },
  rejected: { label: 'Rejected', tone: 'pink' as const },
}

const PAGE_SIZE = 8

export function ChallanManagementPage() {
  const [status, setStatus] = useState<ChallanStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState<AdminChallan | null>(null)
  const toast = useToast()
  const queryClient = useQueryClient()

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(id)
  }, [search])

  const queryKey = ['admin', 'challans', { status, q: debouncedSearch, page }]

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey,
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) })
      if (status !== 'all') params.set('status', status)
      if (debouncedSearch) params.set('q', debouncedSearch)
      return api.get<Paginated<AdminChallan>>(`/admin/challans?${params.toString()}`)
    },
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  })

  const reject = useMutation({
    mutationFn: (challan: AdminChallan) =>
      api.patch<{ message: string }>(`/admin/challans/${challan.id}/reject`),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'challans'] })
      queryClient.invalidateQueries({ queryKey: ['challan'] })
      setTarget(null)
      toast.show(response.message, 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const rows = data?.data ?? []
  const meta = data?.meta

  return (
    <div>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl font-semibold text-ice">Challan management</h1>
        <p className="text-xs text-lavender">
          Every fee challan, its status and its verification code. Reject a challan when fraud is found.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => {
                setStatus(filter.value)
                setPage(1)
              }}
              aria-pressed={status === filter.value}
              className={cn(
                'rounded-full px-3 py-1.5 text-[0.6875rem] font-medium transition',
                status === filter.value
                  ? 'bg-gradient-to-r from-neon to-magenta text-white'
                  : 'border border-line bg-white/[0.03] text-lavender hover:text-ice',
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="challan-search" className="sr-only">
            Search challans
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-lavender-dim" />
          <input
            id="challan-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search number, name or roll no…"
            className="h-10 w-full rounded-control border border-line bg-void/50 pl-9 pr-3 text-xs text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/50 focus:ring-2 focus:ring-neon/20"
          />
        </div>
      </div>

      <div className="glass mt-4 overflow-hidden rounded-card shadow-card">
        {isError ? (
          <div className="p-5">
            <Alert tone="error" title="Challans did not load">
              {errorMessage(error)}
            </Alert>
            <Button variant="soft" size="sm" className="mt-3" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="ml-auto h-3 w-16" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-11 place-items-center rounded-card bg-white/[0.05] text-lavender-dim">
              <Receipt className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ice">No challans match</p>
            <p className="mt-1 max-w-xs text-xs text-lavender-dim">
              Change the filter or clear the search to see other records.
            </p>
          </div>
        ) : (
          <>
            {/* Table on desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">
                    <th scope="col" className="px-4 py-3 font-medium">Challan</th>
                    <th scope="col" className="px-4 py-3 font-medium">Student</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                    <th scope="col" className="px-4 py-3 font-medium">Due</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-line/60 last:border-0 hover:bg-white/[0.025]">
                      <td className="px-4 py-3">
                        <p className="font-medium text-ice">{row.challanNumber}</p>
                        <p className="text-[0.625rem] text-lavender-dim">Sem {row.semester}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-ice">{row.studentName}</p>
                        <p className="text-[0.625rem] text-lavender-dim">{row.rollNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-ice">
                        {formatMoney(row.amount)}
                      </td>
                      <td className="px-4 py-3 text-lavender-dim">{formatDate(row.dueDate)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={statusMeta[row.status].tone}>{statusMeta[row.status].label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {row.status === 'rejected' ? (
                          <span className="text-[0.625rem] text-lavender-dim">Rejected</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setTarget(row)}
                            className="inline-flex items-center gap-1 rounded-full border border-pink/25 px-2.5 py-1 text-[0.625rem] font-semibold text-[#ffb4c7] transition hover:bg-pink/10"
                          >
                            <ShieldX className="size-3" />
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards on phones */}
            <ul className="divide-y divide-line md:hidden">
              {rows.map((row) => (
                <li key={row.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[0.8125rem] font-semibold text-ice">{row.studentName}</p>
                      <p className="truncate text-[0.625rem] text-lavender-dim">{row.rollNumber}</p>
                      <p className="mt-1 truncate font-mono text-[0.625rem] text-lavender">
                        {row.challanNumber}
                      </p>
                    </div>
                    <Badge tone={statusMeta[row.status].tone}>{statusMeta[row.status].label}</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs font-semibold text-ice">{formatMoney(row.amount)}</p>
                    <p className="text-[0.625rem] text-lavender-dim">Due {formatDate(row.dueDate)}</p>
                  </div>
                  {row.status !== 'rejected' ? (
                    <button
                      type="button"
                      onClick={() => setTarget(row)}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-pink/25 px-2.5 py-1 text-[0.625rem] font-semibold text-[#ffb4c7]"
                    >
                      <ShieldX className="size-3" /> Reject challan
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        )}

        {meta && meta.total > 0 ? (
          <div className="flex flex-col gap-2 border-t border-line px-4 py-3 text-[0.6875rem] text-lavender-dim sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5">
              {isFetching ? <Loader2 className="size-3 animate-spin" /> : null}
              {meta.total} challan{meta.total === 1 ? '' : 's'} · page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={meta.page <= 1}
                className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 transition hover:text-ice disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" /> Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((value) => Math.min(meta.totalPages, value + 1))}
                disabled={meta.page >= meta.totalPages}
                className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 transition hover:text-ice disabled:opacity-40"
              >
                Next <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex items-start gap-2 text-[0.625rem] leading-relaxed text-lavender-dim">
        <AlertCircle className="mt-px size-3.5 shrink-0" />
        Rejecting a paid challan marks it invalid for registration and verification. The record is kept for audit.
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        title="Reject this challan?"
        description={
          target
            ? `${target.challanNumber} for ${target.studentName}. It will fail verification and block registration.`
            : ''
        }
        confirmLabel="Reject challan"
        tone="danger"
        pending={reject.isPending}
        onConfirm={() => target && reject.mutate(target)}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}
