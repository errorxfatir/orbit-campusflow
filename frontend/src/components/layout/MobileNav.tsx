import { NavLink } from 'react-router-dom'
import { Search } from 'lucide-react'
import { mobileNav } from '@/config/navigation'
import { cn } from '@/lib/utils'

/**
 * Bottom navigation for phones. The centre button opens global search, so the
 * bar has a clear thumb target in the middle.
 */
export function MobileNav() {
  const [first, second, third] = mobileNav

  return (
    <nav
      aria-label="Mobile"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink lg:hidden"
    >
      <ul className="grid grid-cols-4 items-end px-2 pb-2 pt-2">
        <MobileItem item={first} />
        <MobileItem item={second} />

        <li className="flex justify-center">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('orbit:open-search'))}
            aria-label="Search Orbit"
            className="-mt-7 flex flex-col items-center gap-1"
          >
            <span className="grid size-14 place-items-center rounded-full bg-carbon text-paper shadow-[0_0_0_4px_var(--color-void),0_10px_24px_-14px_rgba(22,21,15,0.9)] transition active:scale-95">
              <Search className="size-6" />
            </span>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-neon">Search</span>
          </button>
        </li>

        <MobileItem item={third} />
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
              <span className="absolute inset-x-4 -top-2 h-[2px] rounded-full bg-carbon" />
            ) : null}
            <item.icon
              className={cn('size-5', isActive ? 'text-ice' : 'text-lavender-dim')}
              strokeWidth={isActive ? 2.2 : 1.8}
            />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute right-2 top-1 grid size-4 place-items-center rounded-full bg-pink text-[0.5rem] font-medium text-paper">
                {item.badge}
              </span>
            ) : null}
          </>
        )}
      </NavLink>
    </li>
  )
}
