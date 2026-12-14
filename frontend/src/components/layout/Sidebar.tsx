import { NavLink, Link } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import type { NavItem, ShortcutRow } from '@/config/navigation'
import { cn } from '@/lib/utils'

type Props = {
  groups: { title: string; items: NavItem[] }[]
  shortcuts: ShortcutRow[]
  open: boolean
  onToggle: () => void
  home: string
  caption: string
}

/**
 * The desktop side menu. It can fold to a rail of icons, and the choice is kept
 * on the device. Every item shows its key, so the keyboard is never a secret.
 */
export function Sidebar({ groups, shortcuts, open, onToggle, home, caption }: Props) {
  function keyFor(to: string) {
    return shortcuts.find((row) => row.to === to)?.key
  }

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-void/80 backdrop-blur transition-[width] duration-300 lg:flex',
        open ? 'w-[15rem]' : 'w-[4.5rem]',
      )}
      aria-label="Side menu"
    >
      <div className={cn('flex items-center gap-2 px-3 pb-3 pt-5', open ? 'justify-between' : 'justify-center')}>
        <Link
          to={home}
          className="flex min-w-0 items-center gap-2.5"
          aria-label={`${caption} home`}
        >
          <OrbitMark className="size-7 shrink-0" />
          {open ? (
            <span className="min-w-0">
              <span className="block truncate font-display text-base tracking-[0.16em] text-ice">
                ORBIT
              </span>
              <span className="block truncate font-mono text-[0.5rem] uppercase tracking-[0.16em] text-lavender-dim">
                {caption}
              </span>
            </span>
          ) : null}
        </Link>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? 'Collapse the side menu' : 'Open the side menu'}
          title={open ? 'Collapse the side menu' : 'Open the side menu'}
          className="grid size-8 shrink-0 place-items-center rounded-control text-lavender-dim transition hover:bg-carbon/[0.06] hover:text-ice"
        >
          {open ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {groups.map((group) => (
          <div key={group.title} className="mt-2 first:mt-0">
            {open ? (
              <p className="px-2 pb-1 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-lavender-dim">
                {group.title}
              </p>
            ) : (
              <div className="mx-auto mb-1.5 h-px w-6 bg-line" />
            )}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const key = keyFor(item.to)
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      title={open ? undefined : item.label}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-2.5 rounded-control px-2 py-2 text-[0.8125rem] transition',
                          open ? 'justify-start' : 'justify-center',
                          isActive
                            ? 'bg-carbon/[0.07] font-medium text-ice'
                            : 'text-lavender hover:bg-carbon/[0.04] hover:text-ice',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={cn(
                              'size-4 shrink-0',
                              isActive ? 'text-[#94401f]' : 'text-lavender-dim group-hover:text-ice',
                            )}
                            strokeWidth={1.8}
                          />
                          {open ? (
                            <>
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              {key ? (
                                <kbd className="rounded border border-line px-1 font-mono text-[0.5rem] uppercase text-lavender-dim">
                                  {key}
                                </kbd>
                              ) : null}
                            </>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {open ? (
        <p className="px-3 pb-4 text-[0.5625rem] leading-relaxed text-lavender-dim">
          Press a key on any page. Hover the rail icons for names.
        </p>
      ) : null}
    </aside>
  )
}
