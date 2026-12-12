import { NavLink } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { RobotMascot } from '@/components/brand/RobotMascot'
import { primaryNav } from '@/config/navigation'
import { cn } from '@/lib/utils'

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-ink/80 backdrop-blur-2xl lg:flex">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_50%_0%,rgba(160,32,240,0.22),transparent_70%)]" />

      <div className="relative flex items-center gap-3 px-6 pb-5 pt-7">
        <OrbitMark className="size-10 drop-shadow-[0_0_16px_rgba(224,43,255,0.55)]" />
        <div className="leading-none">
          <p className="font-display text-lg font-semibold tracking-[0.22em] text-ice">ORBIT</p>
          <p className="mt-1 text-[0.625rem] tracking-[0.16em] text-lavender-dim">ACADEMIA OF YOUR OWN</p>
        </div>
      </div>

      <nav aria-label="Main" className="no-scrollbar relative flex-1 overflow-y-auto px-3 pb-2">
        <ul className="space-y-1">
          {primaryNav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-control px-3.5 py-2.5 text-[0.875rem] transition duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-neon via-magenta to-pink font-semibold text-white shadow-[0_10px_30px_-10px_rgba(224,43,255,0.75)]'
                      : 'font-medium text-lavender hover:bg-white/[0.05] hover:text-ice',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        'size-[18px] shrink-0 transition',
                        isActive ? 'text-white' : 'text-lavender-dim group-hover:text-magenta',
                      )}
                      strokeWidth={1.8}
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={cn(
                          'grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[0.625rem] font-bold',
                          isActive ? 'bg-white/25 text-white' : 'bg-pink text-white',
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-card border border-neon/25 bg-neon/[0.08] p-3.5">
          <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-ice">
            <Sparkles className="size-3.5 text-magenta" /> Need help?
          </p>
          <p className="mt-0.5 text-[0.6875rem] leading-snug text-lavender">Ask Orbit AI for a quick answer.</p>
          <NavLink
            to="/orbit-ai"
            className="mt-2.5 inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-[#e4b8ff] transition hover:text-ice"
          >
            Open Orbit AI
            <ArrowRight className="size-3.5" />
          </NavLink>
        </div>

        <div className="relative mt-2 flex justify-center">
          <div className="pointer-events-none absolute bottom-4 size-32 rounded-full bg-neon/25 blur-3xl" />
          <RobotMascot className="relative h-[168px] w-[150px] animate-float-slow" />
        </div>
      </nav>
    </aside>
  )
}
