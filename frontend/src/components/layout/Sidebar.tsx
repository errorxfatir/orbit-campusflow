import { NavLink } from 'react-router-dom'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { RobotMascot } from '@/components/brand/RobotMascot'
import { primaryNav } from '@/config/navigation'
import { cn } from '@/lib/utils'

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-ink lg:flex">
      <div className="relative flex items-center gap-3 px-6 pb-5 pt-7">
        <OrbitMark className="size-9" />
        <div className="leading-none">
          <p className="font-display text-xl tracking-[0.16em] text-ice">ORBIT</p>
          <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-lavender-dim">CampusFlow</p>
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
                      ? 'bg-carbon font-medium text-paper'
                      : 'font-medium text-lavender hover:bg-carbon/[0.05] hover:text-ice',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        'size-[18px] shrink-0 transition',
                        isActive ? 'text-paper' : 'text-lavender-dim group-hover:text-neon',
                      )}
                      strokeWidth={1.8}
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={cn(
                          'grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[0.625rem] font-bold',
                          isActive ? 'bg-paper/25 text-paper' : 'bg-pink text-paper',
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

        <div className="relative mt-2 flex justify-center">
          <div className="pointer-events-none absolute bottom-4 size-32 rounded-full bg-carbon/10 blur-3xl" />
          <RobotMascot className="relative h-[168px] w-[150px] animate-float-slow" />
        </div>
      </nav>
    </aside>
  )
}
