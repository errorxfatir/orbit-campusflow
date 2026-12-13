import { Link } from 'react-router-dom'
import { ArrowUpToLine, BookMarked, CalendarCheck2, ChartNoAxesColumn, Zap } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

const actions = [
  { label: 'View grades', to: '/grades', icon: ChartNoAxesColumn },
  { label: 'Submit assignment', to: '/assignments', icon: ArrowUpToLine },
  { label: 'Check attendance', to: '/attendance', icon: CalendarCheck2 },
  { label: 'Browse library', to: '/resources', icon: BookMarked },
]

export function QuickActions({ className }: { className?: string }) {
  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader icon={<Zap className="size-4" />} title="Quick actions" hint="Things you do often" />

      <div className="mt-4 grid flex-1 grid-cols-2 gap-2.5 px-5 pb-5">
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="group relative flex flex-col justify-between gap-3 overflow-hidden rounded-control border border-line bg-ink/40 p-3 transition duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface"
          >
            <action.icon className="size-[1.15rem] text-ice/70 transition group-hover:text-neon" strokeWidth={1.6} />
            <span className="text-[0.6875rem] font-medium leading-tight text-ice">{action.label}</span>
          </Link>
        ))}
      </div>
    </Card>
  )
}
