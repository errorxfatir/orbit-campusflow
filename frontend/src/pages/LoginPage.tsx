import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react'
import { ORBIT_PAGES, OrbitSystem } from '@/components/landing/OrbitSystem'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { errorMessage } from '@/lib/api'
import { homeFor, useLogin, useMe } from '@/hooks/useAuth'

const schema = z.object({
  identifier: z.string().trim().min(3, 'Enter your roll number or email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

type FormValues = z.infer<typeof schema>

const FACTS = [
  { value: '08', label: 'Student pages' },
  { value: '01', label: 'Sign-in' },
  { value: '00', label: 'Paper forms' },
]

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: existing } = useMe()
  const login = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '' },
  })

  const from = (location.state as { from?: string } | null)?.from

  useEffect(() => {
    if (existing) navigate(homeFor(existing), { replace: true })
  }, [existing, navigate])

  function onSubmit(values: FormValues) {
    login.mutate(values, {
      onSuccess: (user) => {
        const destination = from && from.startsWith('/admin') === (user.role === 'admin') ? from : homeFor(user)
        navigate(destination, { replace: true })
      },
    })
  }

  function fillDemo(kind: 'student' | 'admin') {
    setValue('identifier', kind === 'student' ? 'fatir.imtiaz@orbit.edu' : 'admin@orbit.edu')
    setValue('password', kind === 'student' ? 'Orbit@123' : 'Orbit@Admin1')
  }

  function openSignIn() {
    document.getElementById('sign-in')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => document.getElementById('identifier')?.focus(), 420)
  }

  return (
    <div className="lp min-h-dvh">
      <header className="border-b border-[var(--lp-rule)]">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/login" className="flex items-baseline gap-2.5" aria-label="Orbit home">
            <span className="lp-serif text-[1.65rem] leading-none">Orbit</span>
            <span className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">CampusFlow</span>
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6">
            <ThemeToggle tone="paper" />
            <Link
              to="/verify-challan"
              className="lp-mono text-[0.5625rem] text-[var(--lp-ink-soft)] underline-offset-4 hover:text-[var(--lp-ink)] hover:underline"
            >
              Verify a challan
            </Link>
            <button
              type="button"
              onClick={openSignIn}
              className="lp-mono text-[0.5625rem] text-[var(--lp-ink-soft)] underline-offset-4 hover:text-[var(--lp-ink)] hover:underline"
            >
              Sign in
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] px-5 pb-16 sm:px-8">
        <div className="grid gap-12 pt-9 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-14 lg:pt-12 xl:gap-20">
          <section aria-labelledby="landing-title" className="min-w-0">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="lp-hairline h-px w-8" />
              <p className="lp-mono text-[0.5625rem] text-[var(--lp-ink-mute)]">
                COMSATS University · CITE 2026
              </p>
            </div>

            <h1
              id="landing-title"
              className="lp-serif mt-5 text-[clamp(2.5rem,5.4vw,4rem)] leading-[0.98] tracking-[-0.02em]"
            >
              Every part of your
              <br className="hidden sm:block" /> semester, in one orbit.
            </h1>

            <p className="mt-5 max-w-[33rem] text-[0.9375rem] leading-[1.75] text-[var(--lp-ink-soft)]">
              One account for registration, fees, the date sheet, exams and results. Each page
              turns around the same record, so nothing has to be checked twice.
            </p>

            <OrbitSystem
              onEnter={openSignIn}
              linked={false}
              hint="Drag the sphere to turn the orbit · Sign in to open a page"
            />

            <dl className="mt-10 grid max-w-[33rem] grid-cols-3 border-t border-[var(--lp-rule)]">
              {FACTS.map((fact) => (
                <div key={fact.label} className="border-r border-[var(--lp-rule)] px-4 py-3 last:border-r-0">
                  <dt className="lp-serif text-[1.5rem] leading-none">{fact.value}</dt>
                  <dd className="lp-mono mt-1.5 text-[0.5rem] text-[var(--lp-ink-mute)]">{fact.label}</dd>
                </div>
              ))}
            </dl>
          </section>

          <aside id="sign-in" className="scroll-mt-4 lg:sticky lg:top-8">
            <div className="border border-[var(--lp-rule)] bg-[var(--lp-paper-2)]">
              <div className="border-b border-[var(--lp-rule)] px-5 py-5">
                <p className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">Student and staff access</p>
                <h2 className="lp-serif mt-2 text-[2rem] leading-none">Sign in</h2>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--lp-ink-soft)]">
                  Use your roll number or university email.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-5 py-5" noValidate>
                <div>
                  <label htmlFor="identifier" className="lp-mono block text-[0.5rem] text-[var(--lp-ink-mute)]">
                    Roll number or email
                  </label>
                  <input
                    id="identifier"
                    className="lp-input mt-2"
                    placeholder="CIIT/SP24/BSCS-0142"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={errors.identifier ? true : undefined}
                    {...register('identifier')}
                  />
                  {errors.identifier ? (
                    <p className="mt-1.5 text-[0.6875rem] text-[var(--lp-accent)]">{errors.identifier.message}</p>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="password" className="lp-mono block text-[0.5rem] text-[var(--lp-ink-mute)]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="lp-mono text-[0.5rem] text-[var(--lp-ink-soft)] underline-offset-4 hover:text-[var(--lp-ink)] hover:underline"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="lp-input mt-2"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={errors.password ? true : undefined}
                    {...register('password')}
                  />
                  {errors.password ? (
                    <p className="mt-1.5 text-[0.6875rem] text-[var(--lp-accent)]">{errors.password.message}</p>
                  ) : null}
                </div>

                {login.isError ? (
                  <p role="alert" className="border-l-2 border-[var(--lp-accent)] pl-3 text-[0.75rem] leading-relaxed text-[var(--lp-accent)]">
                    {errorMessage(login.error)}
                  </p>
                ) : null}

                <button type="submit" className="lp-submit" disabled={login.isPending} aria-busy={login.isPending}>
                  {login.isPending ? 'Signing in…' : 'Sign in'}
                  {login.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ArrowRight className="size-3.5" />
                  )}
                </button>
              </form>

              <div className="border-t border-[var(--lp-rule)] px-5 py-4">
                <p className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">Demo accounts</p>
                <div className="mt-2">
                  <button type="button" onClick={() => fillDemo('student')} className="lp-demo">
                    <span className="text-[0.8125rem] font-medium">Student</span>
                    <span className="text-[0.625rem] text-[var(--lp-ink-mute)]">fatir.imtiaz@orbit.edu</span>
                  </button>
                  <button type="button" onClick={() => fillDemo('admin')} className="lp-demo">
                    <span className="text-[0.8125rem] font-medium">Administrator</span>
                    <span className="text-[0.625rem] text-[var(--lp-ink-mute)]">admin@orbit.edu</span>
                  </button>
                </div>
                <p className="mt-3 text-[0.6875rem] leading-relaxed text-[var(--lp-ink-mute)]">
                  Click an account to fill the form. Passwords are listed in the README.
                </p>
              </div>
            </div>

            <nav aria-label="Portal pages" className="mt-9 hidden border-t border-[var(--lp-rule)] pt-4 lg:block">
              <p className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">Inside the portal</p>
              <ul className="mt-2">
                {ORBIT_PAGES.map((page) => (
                  <li key={page.to}>
                    <Link
                      to={page.to}
                      className="group flex items-baseline gap-3 border-b border-[var(--lp-rule)] py-2 text-[0.8125rem] text-[var(--lp-ink-soft)] transition-colors hover:text-[var(--lp-ink)]"
                    >
                      <span className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)] transition-colors group-hover:text-[var(--lp-accent)]">
                        {page.no}
                      </span>
                      <span className="flex-1">{page.label}</span>
                      <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </main>

      <footer className="border-t border-[var(--lp-rule)]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">
            Orbit — CampusFlow · COMSATS University
          </p>
          <p className="lp-mono text-[0.5rem] text-[var(--lp-ink-mute)]">
            CITE 2026 · Demo records are synthetic
          </p>
        </div>
      </footer>
    </div>
  )
}
