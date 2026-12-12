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
  violet: {
    tile: 'from-neon/25 to-neon/5 text-[#dcb3ff] ring-neon/30',
    glow: 'bg-neon/25',
    helper: 'text-[#c9a6ff]',
  },
  pink: {
    tile: 'from-pink/25 to-pink/5 text-[#ffb4c7] ring-pink/30',
    glow: 'bg-pink/20',
    helper: 'text-[#ffb4c7]',
  },
  cyan: {
    tile: 'from-cyan/25 to-cyan/5 text-[#a5f6e8] ring-cyan/30',
    glow: 'bg-cyan/20',
    helper: 'text-[#a5f6e8]',
  },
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
        className="absolute inset-0 -z-10 size-full scale-[1.06] object-cover object-[62%_center] brightness-[1.12] saturate-[1.12]"
      />

      {/* Readability overlays: dark on the text side, warm sky kept on the right. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(96deg,rgba(7,6,12,0.94)_0%,rgba(7,6,12,0.78)_32%,rgba(11,7,20,0.28)_60%,rgba(7,6,12,0.4)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-void via-void/15 to-transparent"
      />

      <div className="flex min-h-[19rem] flex-col justify-between gap-6 p-5 sm:min-h-[21rem] sm:p-7 lg:min-h-[23rem] lg:p-9">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-ink/50 px-3 py-1.5 text-[0.6875rem] font-medium text-lavender backdrop-blur-md">
            <Building2 className="size-3.5 text-[#d9b3ff]" />
            {student.university}
          </span>

          <h1 className="mt-4 font-display text-[1.75rem] leading-[1.15] tracking-tight text-ice sm:text-4xl lg:text-[3.25rem]">
            <span className="block font-normal text-ice/90">{greeting()},</span>
            <span className="block text-gradient font-bold">{user?.name ?? student.fullName}.</span>
          </h1>

          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-ice/70 sm:text-sm">
            Keep going. Great things are ahead. <span aria-hidden="true">✨</span>
          </p>
        </div>

        <ul className="grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3 lg:max-w-[34rem]">
          {heroStats.map((stat) => {
            const Icon = statIcons[stat.id as keyof typeof statIcons]
            const tone = toneStyles[stat.tone]
            return (
              <li
                key={stat.id}
                className="group relative overflow-hidden rounded-[1rem] border border-line bg-ink/55 p-2.5 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-line-strong sm:p-3"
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
                      'grid size-6 shrink-0 place-items-center rounded-[0.5rem] bg-gradient-to-br ring-1 ring-inset sm:size-8 sm:rounded-[0.55rem]',
                      tone.tile,
                    )}
                  >
                    <Icon className="size-3 sm:size-4" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-baseline gap-1 font-display text-base font-semibold leading-none text-ice sm:text-xl">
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
                    <p className="mt-1 truncate text-[0.5625rem] leading-none text-lavender sm:text-[0.6875rem]">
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
