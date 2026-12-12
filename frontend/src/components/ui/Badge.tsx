import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'violet' | 'pink' | 'cyan' | 'neutral' | 'amber'

const tones: Record<Tone, string> = {
  violet: 'bg-neon/15 text-[#d9b3ff] ring-neon/30',
  pink: 'bg-pink/15 text-[#ffb3c9] ring-pink/30',
  cyan: 'bg-cyan/15 text-[#9df5e6] ring-cyan/30',
  amber: 'bg-amber/15 text-[#ffd9a1] ring-amber/30',
  neutral: 'bg-white/[0.06] text-lavender ring-white/10',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold leading-none ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
