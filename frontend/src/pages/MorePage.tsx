import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { primaryNav } from '@/config/navigation'

/** "More" tab on phones: every destination outside the bottom bar. */
export function MorePage() {
  const items = primaryNav.filter((item) => !['/', '/academics', '/messages'].includes(item.to))

  return (
    <div className="pt-4">
      <h1 className="font-display text-lg font-semibold text-ice">More</h1>
      <p className="mt-1 text-xs text-lavender-dim">Everything else in your Orbit workspace.</p>

      <Card className="mt-4 divide-y divide-line overflow-hidden">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-h-[3.25rem] items-center gap-3 px-4 py-3 transition hover:bg-white/[0.04]"
          >
            <span className="grid size-8 place-items-center rounded-control bg-white/[0.06] text-magenta ring-1 ring-inset ring-white/10">
              <item.icon className="size-4" strokeWidth={1.8} />
            </span>
            <span className="flex-1 text-[0.8125rem] font-medium text-ice">{item.label}</span>
            {item.badge ? (
              <span className="grid size-5 place-items-center rounded-full bg-pink text-[0.5625rem] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
            <ChevronRight className="size-4 text-lavender-dim" />
          </Link>
        ))}
      </Card>
    </div>
  )
}
