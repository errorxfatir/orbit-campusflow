import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Copy, CreditCard, Loader2, Receipt, ShieldCheck } from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { formatDate, formatMoney } from '@/lib/format'
import type { MyChallanResponse, PaymentResponse } from '@/types/api'

const statusTone = {
  generated: { label: 'Unpaid', tone: 'amber' as const },
  paid: { label: 'Paid', tone: 'cyan' as const },
  rejected: { label: 'Rejected', tone: 'pink' as const },
}

/** Semester fee strip on the student dashboard. Real data, real payment. */
export function FeeCard() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)

  const { data, isPending, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['challan'],
    queryFn: () => api.get<MyChallanResponse>('/fees/my-challan'),
    staleTime: 15_000,
  })

  const pay = useMutation({
    mutationFn: (challanId: string) => api.post<PaymentResponse>(`/fees/pay/${challanId}`),
    onSuccess: (response) => {
      queryClient.setQueryData<MyChallanResponse>(['challan'], (current) => ({
        challan: response.challan,
        isFeeDefaulter: current?.isFeeDefaulter ?? false,
      }))
      queryClient.invalidateQueries({ queryKey: ['challan'] })
      setConfirming(false)
      toast.show(response.message, 'success')
    },
    onError: (cause) => {
      toast.show(errorMessage(cause), 'error')
    },
  })

  if (isPending) {
    return (
      <Card className="p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="size-10 rounded-control" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-9 w-24 rounded-control" />
        </div>
      </Card>
    )
  }

  if (isError) {
    return (
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Alert tone="error" title="Fee details did not load" className="flex-1">
            {errorMessage(error)}
          </Alert>
          <Button variant="soft" size="sm" onClick={() => void refetch()} disabled={isRefetching}>
            {isRefetching ? <Loader2 className="size-3.5 animate-spin" /> : null}
            Try again
          </Button>
        </div>
      </Card>
    )
  }

  const challan = data?.challan

  if (!challan) {
    return (
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-control bg-white/[0.06] text-lavender ring-1 ring-inset ring-white/10">
            <Receipt className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ice">No fee challan yet</p>
            <p className="text-xs text-lavender-dim">The finance office has not generated your challan.</p>
          </div>
        </div>
        <Link to="/fees" className="text-xs font-semibold text-[#e4b8ff] hover:text-ice">
          Open Fees
        </Link>
      </Card>
    )
  }

  const status = statusTone[challan.status]

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-neon/15 text-[#e4b8ff] ring-1 ring-inset ring-neon/30">
            <CreditCard className="size-[18px]" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-ice">Semester {challan.semester} fee</h2>
              <Badge tone={status.tone}>{status.label}</Badge>
              {data?.isFeeDefaulter ? <Badge tone="pink">Defaulter flag</Badge> : null}
            </div>
            <p className="mt-1 truncate text-xs text-lavender-dim">
              {challan.challanNumber} · Due {formatDate(challan.dueDate)}
            </p>
            {challan.status === 'paid' ? (
              <p className="mt-1 text-[0.6875rem] text-cyan">
                Paid on {formatDate(challan.paidAt)}. Your seat is clear for registration.
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <p className="font-display text-xl font-semibold tracking-tight text-ice">
              {formatMoney(challan.amount)}
            </p>
            {challan.status === 'generated' ? (
              <Button onClick={() => setConfirming(true)} disabled={pay.isPending}>
                {pay.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                Pay now
              </Button>
            ) : challan.status === 'paid' ? (
              <Link
                to="/verify-challan"
                className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line bg-white/[0.05] px-3.5 text-xs font-semibold text-ice transition hover:bg-white/[0.09]"
              >
                <ShieldCheck className="size-3.5 text-cyan" />
                Verify
              </Link>
            ) : (
              <Link to="/fees" className="text-xs font-semibold text-[#ffb4c7] hover:text-ice">
                Details
              </Link>
            )}
          </div>
        </div>

        {challan.status === 'paid' && challan.verificationCode ? (
          <div className="flex flex-col gap-2 border-t border-line bg-white/[0.02] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2 text-[0.6875rem] text-lavender">
              <CheckCircle2 className="size-3.5 text-cyan" />
              Verification code
              <code className="rounded-md bg-void/60 px-2 py-1 font-mono text-[0.6875rem] tracking-wide text-ice">
                {challan.verificationCode}
              </code>
            </div>
            <CopyCodeButton code={challan.verificationCode} />
          </div>
        ) : null}

        {challan.status === 'rejected' ? (
          <div className="border-t border-line px-4 py-3 sm:px-5">
            <Alert tone="error" title="Challan rejected">
              The finance office rejected this challan. Visit the office with your receipt to resolve it.
            </Alert>
          </div>
        ) : null}
      </Card>

      <ConfirmDialog
        open={confirming}
        title="Pay semester fee?"
        description={`This records a payment of ${formatMoney(
          challan.amount,
        )} for challan ${challan.challanNumber}. Payment is simulated for this portal.`}
        confirmLabel="Pay now"
        pending={pay.isPending}
        onConfirm={() => pay.mutate(challan.id)}
        onCancel={() => setConfirming(false)}
      />

      {challan.status === 'paid' ? <span className="sr-only" role="status">Fee paid</span> : null}
    </>
  )
}

function CopyCodeButton({ code }: { code: string }) {
  const toast = useToast()

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      toast.show('Verification code copied.', 'info')
    } catch {
      toast.show('Could not copy. Select the code and copy it manually.', 'error')
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex items-center gap-1 self-start rounded-full border border-line px-2.5 py-1 text-[0.625rem] font-medium text-lavender transition hover:bg-white/[0.06] hover:text-ice sm:self-auto"
    >
      <Copy className="size-3" />
      Copy code
    </button>
  )
}

