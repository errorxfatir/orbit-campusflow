import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, BadgeCheck, Loader2, Search, ShieldAlert, ShieldQuestion } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { ApiError, api } from '@/lib/api'
import { formatDate, formatMoney } from '@/lib/format'
import type { VerifyResult, VerifyResultName } from '@/types/api'

const schema = z.object({
  challanNumber: z.string().trim().min(4, 'Enter the challan number.'),
  code: z.string().trim().optional(),
})

type FormValues = z.infer<typeof schema>

const resultStyles: Record<
  VerifyResultName,
  { tone: 'success' | 'error' | 'info'; label: string; icon: typeof BadgeCheck }
> = {
  paid: { tone: 'success', label: 'Genuine and paid', icon: BadgeCheck },
  unpaid: { tone: 'info', label: 'Genuine but unpaid', icon: ShieldQuestion },
  rejected: { tone: 'error', label: 'Rejected by the university', icon: ShieldAlert },
  code_mismatch: { tone: 'error', label: 'Verification code does not match', icon: ShieldAlert },
  invalid: { tone: 'error', label: 'Invalid challan', icon: ShieldAlert },
}

export function VerifyChallanPage() {
  const [result, setResult] = useState<VerifyResult | null>(null)
  const [failure, setFailure] = useState<{ message: string; code: string } | null>(null)
  const [pending, setPending] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { challanNumber: '', code: '' } })

  async function onSubmit(values: FormValues) {
    setPending(true)
    setFailure(null)
    setResult(null)
    try {
      const query = values.code ? `?code=${encodeURIComponent(values.code)}` : ''
      const data = await api.get<VerifyResult>(
        `/fees/verify/${encodeURIComponent(values.challanNumber.trim())}${query}`,
      )
      if (data.result === 'invalid') {
        setFailure({ message: data.message, code: 'CHALLAN_NOT_FOUND' })
        return
      }
      setResult(data)
    } catch (error) {
      if (error instanceof ApiError) {
        setFailure({ message: error.message, code: error.code })
      } else {
        setFailure({ message: 'Cannot reach the server. Try again.', code: 'NETWORK_ERROR' })
      }
    } finally {
      setPending(false)
    }
  }

  const style = result ? resultStyles[result.result] : null
  const ResultIcon = style?.icon

  return (
    <div className="relative min-h-dvh overflow-hidden bg-void">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(160,32,240,0.22),transparent_55%),radial-gradient(ellipse_at_90%_100%,rgba(255,52,125,0.14),transparent_50%)]"
      />

      <header className="relative mx-auto flex max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/login" className="flex items-center gap-2.5" aria-label="Orbit home">
          <OrbitMark className="size-8" />
          <span className="font-display text-sm font-semibold tracking-[0.24em] text-ice">ORBIT</span>
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-lavender transition hover:text-ice"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>
      </header>

      <main className="relative mx-auto w-full max-w-xl px-4 pb-16 pt-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-[0.6875rem] font-medium text-[#a8f7e9]">
            <BadgeCheck className="size-3.5" />
            Public verification
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold text-ice sm:text-3xl">Verify a fee challan</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-lavender">
            Enter the challan number and its verification code. This page confirms if a challan is real, paid or fake.
          </p>
        </div>

        <div className="glass mt-6 rounded-panel p-5 shadow-card sm:p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field
              id="challanNumber"
              label="Challan number"
              placeholder="ORB-S5-2026-0001"
              autoCapitalize="characters"
              spellCheck={false}
              error={errors.challanNumber?.message}
              hint="Printed on the top right of your challan."
              {...register('challanNumber')}
            />
            <Field
              id="code"
              label="Verification code (paid challans)"
              placeholder="ORB-0001-PAID"
              autoCapitalize="characters"
              spellCheck={false}
              error={errors.code?.message}
              hint="Leave empty to check if a challan is genuine and unpaid."
              {...register('code')}
            />

            <Button type="submit" disabled={pending} className="w-full" aria-busy={pending}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Checking…
                </>
              ) : (
                <>
                  <Search className="size-4" /> Verify challan
                </>
              )}
            </Button>
          </form>
        </div>

        {failure ? (
          <div className="mt-4">
            <Alert tone="error" title="No matching record">
              {failure.message}
            </Alert>
          </div>
        ) : null}

        {result && result.challan && style && ResultIcon ? (
          <div className="glass mt-4 overflow-hidden rounded-panel shadow-card" role="status">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="grid size-9 place-items-center rounded-control bg-white/[0.06] ring-1 ring-inset ring-white/10">
                <ResultIcon
                  className={
                    result.result === 'paid'
                      ? 'size-4 text-cyan'
                      : result.result === 'unpaid'
                        ? 'size-4 text-neon'
                        : 'size-4 text-pink'
                  }
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ice">{style.label}</p>
                <p className="text-xs text-lavender-dim">{result.message}</p>
              </div>
              <Badge
                tone={
                  result.result === 'paid' ? 'cyan' : result.result === 'unpaid' ? 'violet' : 'pink'
                }
              >
                {result.challan.status}
              </Badge>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-xs">
              <div>
                <dt className="text-lavender-dim">Challan number</dt>
                <dd className="mt-0.5 font-medium text-ice">{result.challan.challanNumber}</dd>
              </div>
              <div>
                <dt className="text-lavender-dim">Amount</dt>
                <dd className="mt-0.5 font-medium text-ice">{formatMoney(result.challan.amount)}</dd>
              </div>
              <div>
                <dt className="text-lavender-dim">Student</dt>
                <dd className="mt-0.5 font-medium text-ice">{result.challan.studentName}</dd>
              </div>
              <div>
                <dt className="text-lavender-dim">Semester</dt>
                <dd className="mt-0.5 font-medium text-ice">{result.challan.semester}</dd>
              </div>
              <div>
                <dt className="text-lavender-dim">{result.challan.paidAt ? 'Paid on' : 'Due date'}</dt>
                <dd className="mt-0.5 font-medium text-ice">
                  {formatDate(result.challan.paidAt ?? result.challan.dueDate)}
                </dd>
              </div>
              <div>
                <dt className="text-lavender-dim">Checked</dt>
                <dd className="mt-0.5 font-medium text-ice">
                  {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </dd>
              </div>
            </dl>

            <div className="border-t border-line bg-white/[0.02] px-5 py-3">
              <p className="text-[0.625rem] leading-relaxed text-lavender-dim">
                This page shows the same record the finance office holds. A challan that is not listed here is not valid.
              </p>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}
