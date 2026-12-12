import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, Sparkles } from 'lucide-react'

type Props = {
  title: string
  description: string
  icon: LucideIcon
  backTo?: string
  backLabel?: string
}

/**
 * Honest landing page for modules that belong to a later phase. It states the
 * status instead of showing sample data that looks real.
 */
export function ModulePage({
  title,
  description,
  icon: Icon,
  backTo = '/',
  backLabel = 'Back to dashboard',
}: Props) {
  return (
    <div className="pt-6">
      <div className="glass mx-auto flex max-w-xl flex-col items-center rounded-panel px-6 py-12 text-center shadow-card">
        <span className="grid size-12 place-items-center rounded-card bg-neon/15 text-[#e4b8ff] ring-1 ring-inset ring-neon/30">
          <Icon className="size-5" />
        </span>
        <h1 className="mt-4 font-display text-xl font-semibold text-ice">{title}</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-lavender">{description}</p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white/[0.04] px-3 py-1.5 text-[0.6875rem] text-lavender-dim">
          <Sparkles className="size-3 text-magenta" />
          This module arrives in a later phase.
        </p>
        <Link
          to={backTo}
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-lavender transition hover:text-ice"
        >
          <ArrowLeft className="size-3.5" />
          {backLabel}
        </Link>
      </div>
    </div>
  )
}
