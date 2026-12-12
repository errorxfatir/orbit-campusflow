import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ArrowRight, TrendingUp } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { academicSummary, semesterPerformance } from '@/data/dashboard'
import { cn } from '@/lib/utils'

const averageGpa =
  semesterPerformance.reduce((total, item) => total + item.gpa, 0) / semesterPerformance.length

type GpaTooltipProps = {
  active?: boolean
  payload?: { payload: { semester: string; gpa: number } }[]
}

function GpaTooltip({ active, payload }: GpaTooltipProps) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-control border border-line-strong bg-ink/95 px-2.5 py-1.5 shadow-card">
      <p className="text-[0.625rem] uppercase tracking-wide text-lavender-dim">{point.semester}</p>
      <p className="text-xs font-semibold text-ice">GPA {point.gpa.toFixed(2)}</p>
    </div>
  )
}

export function AcademicOverview({ className }: { className?: string }) {
  const ratio = academicSummary.cgpa / academicSummary.maxCgpa
  const radius = 52
  const circumference = 2 * Math.PI * radius

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<TrendingUp className="size-4" />}
        title="Academic overview"
        hint="Your grades across semesters"
        action={
          <Link
            to="/grades"
            className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-lavender transition hover:text-ice"
          >
            Details
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <div className="mt-3 flex flex-1 flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-center">
        {/* CGPA ring with a plain-language caption */}
        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:gap-1.5">
          <div className="relative grid size-[7.5rem] place-items-center">
            <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="cgpa-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#A020F0" />
                  <stop offset="0.6" stopColor="#E02BFF" />
                  <stop offset="1" stopColor="#FF347D" />
                </linearGradient>
              </defs>
              <circle cx="64" cy="64" r={radius} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="9" />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="url(#cgpa-ring)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${circumference * ratio} ${circumference}`}
                className="transition-[stroke-dasharray] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 grid place-content-center text-center">
              <p className="font-display text-[1.65rem] font-semibold leading-none text-ice">
                {academicSummary.cgpa.toFixed(2)}
              </p>
              <p className="mt-1 text-[0.5625rem] uppercase tracking-[0.14em] text-lavender-dim">
                CGPA
              </p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-[0.625rem] text-lavender-dim">
              out of {academicSummary.maxCgpa.toFixed(2)}
            </p>
            <p className="mt-0.5 text-[0.625rem] text-lavender">
              Target {academicSummary.targetCgpa.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Trend chart */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-[0.6875rem] font-medium text-lavender">GPA per semester</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan/10 px-2 py-0.5 text-[0.625rem] font-semibold text-[#8ff3e3] ring-1 ring-inset ring-cyan/25">
              <TrendingUp className="size-3" />+{academicSummary.improvement.toFixed(2)}
            </span>
          </div>

          <div className="h-[7.5rem] w-full" role="img" aria-label="Line chart of GPA from semester 1 to semester 5, rising from 3.08 to 3.37">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={semesterPerformance} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gpa-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E02BFF" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#E02BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgb(255 255 255 / 0.06)" vertical={false} />
                <XAxis
                  dataKey="short"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#7c7394', fontSize: 10 }}
                  dy={4}
                />
                <YAxis
                  domain={[3, 3.5]}
                  ticks={[3, 3.25, 3.5]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#7c7394', fontSize: 9 }}
                  width={28}
                  tickFormatter={(value: number) => value.toFixed(1)}
                />
                <Tooltip content={<GpaTooltip />} cursor={{ stroke: 'rgb(255 255 255 / 0.18)' }} />
                <ReferenceLine y={averageGpa} stroke="rgb(170 161 196 / 0.38)" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="gpa"
                  stroke="#E02BFF"
                  strokeWidth={2.4}
                  fill="url(#gpa-fill)"
                  dot={{ r: 3, fill: '#1a0f2b', stroke: '#E02BFF', strokeWidth: 2 }}
                  activeDot={{ r: 4.5, fill: '#FF347D', stroke: '#fff', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.5625rem] text-lavender-dim">
            <span className="inline-flex items-center gap-1">
              <span className="h-[2px] w-3.5 rounded-full bg-magenta" />
              Your GPA
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3.5 border-t border-dashed border-lavender/50" />
              Average {averageGpa.toFixed(2)}
            </span>
          </div>

          <p className="mt-1 text-[0.625rem] leading-snug text-lavender-dim">
            Each point is your GPA for that semester, from oldest to newest.
          </p>
        </div>
      </div>
    </Card>
  )
}
