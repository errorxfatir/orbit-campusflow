import { Orbit } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { OrbitSystem } from '@/components/landing/OrbitSystem'
import { cn } from '@/lib/utils'

/**
 * The portal pages as an orbit, on the signed-in dashboard. Unlike the landing
 * page, each ring item opens its page.
 */
export function OrbitCard({ className }: { className?: string }) {
  return (
    <Card className={cn('flex h-full flex-col overflow-hidden', className)}>
      <CardHeader
        icon={<Orbit className="size-4" />}
        title="Portal orbit"
        hint="Pick a page without using the menu"
      />

      <div className="flex flex-1 items-center px-4 pb-4 pt-2 sm:px-5">
        <OrbitSystem
          variant="card"
          linked
          kicker="CampusFlow"
          title="Portal"
          className="mx-auto"
        />
      </div>

      <p className="border-t border-line px-5 py-2.5 text-[0.625rem] leading-relaxed text-lavender-dim">
        Drag the sphere to turn the rings. Point at a page to hold it still, then click to open it.
      </p>
    </Card>
  )
}
