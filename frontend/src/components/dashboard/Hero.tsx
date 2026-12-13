import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Building2, CalendarDays, CheckCircle2, ChevronUp, GraduationCap } from 'lucide-react'
import campusSunset from '@/assets/images/campus-sunset.webp'
import { heroStats, student } from '@/data/dashboard'
import { useMe } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const statIcons = {
  cgpa: GraduationCap,
  events: CalendarDays,
  tasks: CheckCircle2,
} as const

const toneStyles = {
  violet: { tile: 'bg-neon/10 text-neon ring-neon/20', glow: 'hidden', helper: 'text-cyan' },
  pink: { tile: 'bg-pink/10 text-pink ring-pink/20', glow: 'hidden', helper: 'text-pink' },
  cyan: { tile: 'bg-cyan/10 text-cyan ring-cyan/20', glow: 'hidden', helper: 'text-cyan' },
} as const

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function Hero() {
  const { data: user } = useMe()
  const ref = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '9%'])

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden rounded-panel border border-line-strong shadow-card"
    >
      <motion.img
        src={campusSunset}
        alt=""
        fetchPriority="high"
        style={{ y: reduceMotion ? 0 : imageY }}
        className="absolute inset-0 -z-10 size-full scale-[1.06] object-cover object-[62%_center] grayscale-[0.45] sepia-[0.3] saturate-[0.7]"
      />

      {/* Paper veil on the text side: the photo stays visible on the right. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(96deg,#efeae0_0%,rgba(239,234,224,0.96)_32%,rgba(239,234,224,0.62)_58%,rgba(239,234,224,0.12)_100%)]"
      />

      <div className="flex min-h-[19rem] flex-col justify-between gap-6 p-5 sm:min-h-[21rem] sm:p-7 lg:min-h-[23rem] lg:p-9">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-paper/80 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-lavender">
            <Building2 className="size-3.5 text-neon" />
            {student.university}
          </span>

          <h1 className="mt-4 font-display text-[1.9rem] leading-[1.05] text-ice sm:text-[2.75rem] lg:text-[3.5rem]">
            <span className="block italic text-ice/60">{greeting()},</span>
            <span className="block">{user?.name ?? student.fullName}.</span>
          </h1>

          <p className="mt-3 max-w-sm text-xs leading-relaxed text-lavender sm:text-sm">
            Keep going. Great things are ahead.
          </p>
        </div>

        <ul className="grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3 lg:max-w-[34rem]">
          {heroStats.map((stat) => {
            const Icon = statIcons[stat.id as keyof typeof statIcons]
            const tone = toneStyles[stat.tone]
            return (
              <li
                key={stat.id}
                className="group relative overflow-hidden rounded-control border border-line-strong bg-paper/75 p-2.5 transition duration-300 hover:-translate-y-0.5 hover:bg-paper sm:p-3"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute -right-4 -top-4 size-14 rounded-full blur-2xl transition group-hover:opacity-100',
                    tone.glow,
                  )}
                />
                <div className="relative flex items-center gap-1.5 sm:gap-2">
                  <span
                    className={cn(
                      'grid size-6 shrink-0 place-items-center rounded-[0.25rem] ring-1 ring-inset sm:size-8',
                      tone.tile,
                    )}
                  >
                    <Icon className="size-3 sm:size-4" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-baseline gap-1 font-display text-lg leading-none text-ice sm:text-2xl">
                      {stat.value}
                      {stat.id === 'cgpa' ? (
                        <span
                          className={cn(
                            'hidden items-center text-[0.5625rem] font-medium sm:inline-flex',
                            tone.helper,
                          )}
                        >
                          <ChevronUp className="size-3" />
                          {stat.helper}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 truncate font-mono text-[0.5rem] uppercase leading-none tracking-[0.1em] text-lavender-dim sm:text-[0.5625rem]">
                      <span className="sm:hidden">{stat.shortLabel}</span>
                      <span className="hidden sm:inline">{stat.label}</span>
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
