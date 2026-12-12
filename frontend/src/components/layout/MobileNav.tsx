import { NavLink } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { mobileNav } from '@/config/navigation'
import { cn } from '@/lib/utils'

/**
 * Bottom navigation for phones. The centre Orbit button opens the assistant
 * entry point, so the bar has a clear thumb target in the middle.
 */
export function MobileNav() {
  const [first, second, ...rest] = mobileNav

  return (
    <nav
      aria-label="Mobile"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/90 backdrop-blur-2xl lg:hidden"
    >
      <ul className="grid grid-cols-5 items-end px-2 pb-2 pt-2">
        <MobileItem item={first} />
        <MobileItem item={second} />

        <li className="flex justify-center">
          <NavLink
            to="/orbit-ai"
            aria-label="Orbit AI assistant"
            className="-mt-7 flex flex-col items-center gap-1"
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    'grid size-14 place-items-center rounded-full bg-gradient-to-br from-neon via-magenta to-pink text-white shadow-[0_0_0_5px_rgba(7,6,12,0.95),0_12px_30px_-6px_rgba(224,43,255,0.9)] transition active:scale-95',
                    isActive && 'ring-2 ring-white/40',
                  )}
                >
                  <Sparkles className="size-6" />
                </span>
                <span className="text-[0.625rem] font-semibold text-[#e4b8ff]">Orbit</span>
              </>
            )}
          </NavLink>
        </li>

        {rest.map((item) => (
          <MobileItem key={item.to} item={item} />
        ))}
      </ul>
    </nav>
  )
}

function MobileItem({ item }: { item: (typeof mobileNav)[number] }) {
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-control px-1 py-1.5 text-[0.625rem] font-medium transition',
            isActive ? 'text-ice' : 'text-lavender-dim',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute inset-x-4 -top-2 h-[2px] rounded-full bg-gradient-to-r from-neon to-pink" />
            ) : null}
            <item.icon
              className={cn('size-5', isActive ? 'text-magenta' : 'text-lavender-dim')}
              strokeWidth={isActive ? 2.2 : 1.8}
            />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute right-2 top-1 grid size-4 place-items-center rounded-full bg-pink text-[0.5rem] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
          </>
        )}
      </NavLink>
    </li>
  )
}
