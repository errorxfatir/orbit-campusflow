import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, LayoutPanelLeft, Loader2, LogOut, Music2, Orbit, Sparkles, UserRound } from 'lucide-react'
import { usePlayer } from '@/components/music/PlayerProvider'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useLogout, useMe } from '@/hooks/useAuth'
import { usePrefs, useThemeMode, type ThemeMode } from '@/lib/prefs'
import { playKeyTone } from '@/lib/keySound'
import { cn } from '@/lib/utils'

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description: string
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span className="min-w-0">
        <span className="block text-xs font-medium text-ice">{label}</span>
        <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-lavender-dim">{description}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition',
          checked ? 'bg-carbon' : 'bg-carbon/[0.12]',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-paper shadow transition-all',
            checked ? 'left-[1.375rem]' : 'left-0.5',
          )}
        />
      </button>
    </label>
  )
}

/** Device preferences, account shortcuts and the player volume. */
export function SettingsPage() {
  const { data: user } = useMe()
  const logout = useLogout()
  const { prefs, update } = usePrefs()
  const { mode: themeMode, setMode } = useThemeMode()
  const player = usePlayer()

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', prefs.reduceMotion)
  }, [prefs.reduceMotion])

  useEffect(() => {
    if (Math.abs(player.volume - prefs.volume) > 0.01) player.setVolume(prefs.volume)
    // Only sync the stored value into the player when settings mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="pt-4">
      <h1 className="font-display text-xl text-ice">Settings</h1>
      <p className="text-xs text-lavender">Changes are saved on this device. Your account details stay on the server.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <UserRound className="size-4 text-magenta" />
            <p className="text-sm font-semibold text-ice">Account</p>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-sm font-medium text-ice">{user?.name}</p>
            <p className="text-xs text-lavender-dim">{user?.email}</p>
            <p className="text-[0.6875rem] text-lavender-dim">
              {user?.rollNumber} · Semester {user?.semester}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/profile"
              className="inline-flex h-8 items-center gap-1.5 rounded-[0.6rem] bg-carbon/[0.07] px-3 text-xs font-semibold text-ice ring-1 ring-inset ring-line transition hover:bg-carbon/[0.11]"
            >
              Edit profile
            </Link>
            <Button size="sm" variant="ghost" onClick={() => logout.mutate()} disabled={logout.isPending}>
              {logout.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
              Sign out
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-magenta" />
            <p className="text-sm font-semibold text-ice">Appearance</p>
          </div>
          <div className="mt-2 divide-y divide-line">
            <div className="py-3">
              <p className="text-xs font-medium text-ice">Theme</p>
              <p className="mt-0.5 text-[0.6875rem] leading-relaxed text-lavender-dim">
                Paper is the light theme. Midnight is the dark one. The choice covers every screen.
              </p>
              <div
                role="radiogroup"
                aria-label="Theme"
                className="mt-2 grid grid-cols-3 gap-1 rounded-control bg-carbon/[0.06] p-1"
              >
                {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={themeMode === mode}
                    onClick={() => setMode(mode)}
                    className={cn(
                      'rounded-[0.35rem] px-2 py-1.5 text-[0.6875rem] capitalize transition',
                      themeMode === mode
                        ? 'bg-carbon font-medium text-paper'
                        : 'text-lavender hover:text-ice',
                    )}
                  >
                    {mode === 'light' ? 'Paper' : mode === 'dark' ? 'Midnight' : 'System'}
                  </button>
                ))}
              </div>
            </div>
            <Toggle
              checked={prefs.reduceMotion}
              onChange={(value) => update('reduceMotion', value)}
              label="Reduce motion"
              description="Stops animations and long transitions on this device."
            />
            <Toggle
              checked={prefs.compactLists}
              onChange={(value) => update('compactLists', value)}
              label="Compact lists"
              description="Saves the choice for table-heavy screens. Applies on the next sign-in."
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-magenta" />
            <p className="text-sm font-semibold text-ice">Notifications</p>
          </div>
          <div className="mt-2 divide-y divide-line">
            <Toggle
              checked={prefs.emailNotices}
              onChange={(value) => update('emailNotices', value)}
              label="Email notices"
              description="Fee, registration and result notices to your campus email."
            />
            <Toggle
              checked={prefs.examReminders}
              onChange={(value) => update('examReminders', value)}
              label="Exam reminders"
              description="A reminder on the dashboard before each paper."
            />
          </div>
          <p className="mt-2 text-[0.625rem] text-lavender-dim">
            These switches are saved on this device. Campus email delivery is not connected yet.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <LayoutPanelLeft className="size-4 text-magenta" />
            <p className="text-sm font-semibold text-ice">Navigation</p>
          </div>
          <p className="mt-1 text-[0.6875rem] text-lavender-dim">
            Choose how you move between pages. Every page also has its own key.
          </p>
          <div className="mt-2 divide-y divide-line">
            <Toggle
              checked={prefs.sidebarOpen}
              onChange={(value) => update('sidebarOpen', value)}
              label="Side menu"
              description="The list on the left of a desktop screen. Turn it off to keep only the icon rail."
            />
            <Toggle
              checked={prefs.orbitNav}
              onChange={(value) => update('orbitNav', value)}
              label="Orbit navigator"
              description="The Orbit button and the full-screen ring of pages in the header. Turn it off when you use the side menu."
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[0.625rem] text-lavender-dim">
            <Orbit className="size-3" />
            On a phone the Orbit button stays, because the side menu is hidden there.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Music2 className="size-4 text-magenta" />
            <p className="text-sm font-semibold text-ice">Music</p>
          </div>
          <p className="mt-1 text-[0.6875rem] text-lavender-dim">
            Default volume for the campus player. The player makes its own ambient sound in the browser.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(prefs.volume * 100)}
              aria-label="Default music volume"
              onChange={(event) => {
                const value = Number(event.target.value) / 100
                update('volume', value)
                player.setVolume(value)
              }}
              className="h-1 flex-1 cursor-pointer accent-[var(--color-ice)]"
            />
            <span className="w-9 text-right text-[0.6875rem] tabular-nums text-lavender">
              {Math.round(prefs.volume * 100)}%
            </span>
          </div>
          <Button size="sm" variant="soft" className="mt-3" onClick={player.toggle}>
            {player.isPlaying ? 'Pause player' : 'Play sample'}
          </Button>
          <div className="mt-2 divide-y divide-line">
            <Toggle
              checked={prefs.navSound}
              onChange={(value) => {
                update('navSound', value)
                if (value) playKeyTone('4')
              }}
              label="Key sounds"
              description="Each page number plays its own note. Press a run of numbers to make a short melody."
            />
          </div>
        </Card>
      </div>

      <p className="mt-4 text-center text-[0.625rem] text-lavender-dim">
        Orbit · CampusFlow · CITE 2026 build
      </p>
    </div>
  )
}
