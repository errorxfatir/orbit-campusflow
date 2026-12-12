import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type CardProps = {
  children: ReactNode
  className?: string
  /** Adds the shared hover lift used by dashboard cards. */
  interactive?: boolean
}

export function Card({ children, className, interactive = false }: CardProps) {
  return (
    <section
      className={cn(
        'glass shadow-card relative rounded-card',
        interactive &&
          'transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-line-strong hover:shadow-glow-neon',
        className,
      )}
    >
      {children}
    </section>
  )
}

type CardHeaderProps = {
  icon: ReactNode
  title: string
  /** Plain-language hint so a first-time user knows what the card shows. */
  hint?: string
  action?: ReactNode
  className?: string
}

export function CardHeader({ icon, title, hint, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-5 pt-5', className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-control bg-white/[0.06] text-magenta ring-1 ring-white/10">
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-[0.9375rem] font-semibold text-ice">{title}</h2>
          {hint ? <p className="truncate text-xs text-lavender-dim">{hint}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
