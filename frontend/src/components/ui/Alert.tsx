import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'error' | 'success' | 'info'

const styles: Record<Tone, { box: string; icon: typeof Info }> = {
  error: { box: 'border-pink/30 bg-pink/10 text-[#8c2a1e]', icon: AlertCircle },
  success: { box: 'border-cyan/30 bg-cyan/10 text-[#2f6149]', icon: CheckCircle2 },
  info: { box: 'border-neon/30 bg-neon/10 text-[#94401f]', icon: Info },
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: Tone
  title?: string
  children: ReactNode
  className?: string
}) {
  const style = styles[tone]
  const Icon = style.icon

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-2.5 rounded-control border px-3 py-2.5 text-xs', style.box, className)}
    >
      <Icon className="mt-px size-4 shrink-0" />
      <div className="min-w-0 leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div>
      </div>
    </div>
  )
}
