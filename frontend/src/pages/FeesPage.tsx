import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { FeeCard } from '@/components/dashboard/FeeCard'
import { Card } from '@/components/ui/Card'

export function FeesPage() {
  return (
    <div className="pt-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl font-semibold text-ice">Fee and challan</h1>
        <p className="text-xs text-lavender">
          Your current semester challan, its status and the code you can use to verify it.
        </p>
      </div>

      <div className="mt-4">
        <FeeCard />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-ice">How payment works</h2>
        <ol className="mt-3 space-y-2.5 text-xs text-lavender">
          {[
            'The finance office generates one challan per student and semester.',
            'You pay from this page. Payment is simulated for the competition demo.',
            'The server marks the challan paid and creates a unique verification code.',
            'Registration opens only for students with a paid challan.',
          ].map((step, index) => (
            <li key={step} className="flex gap-2.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/[0.06] text-[0.625rem] font-semibold text-ice ring-1 ring-inset ring-white/10">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
            <ShieldCheck className="size-3.5 text-cyan" />
            Anyone can confirm a challan without signing in.
          </p>
          <Link
            to="/verify-challan"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#e4b8ff] hover:text-ice"
          >
            Open Verify Challan <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  )
}
