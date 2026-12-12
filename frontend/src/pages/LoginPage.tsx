import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck, Sparkles } from 'lucide-react'
import campusSunset from '@/assets/images/campus-sunset.webp'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { errorMessage } from '@/lib/api'
import { homeFor, useLogin, useMe } from '@/hooks/useAuth'

const schema = z.object({
  identifier: z.string().trim().min(3, 'Enter your roll number or email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

type FormValues = z.infer<typeof schema>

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

  return (
    <div className="relative min-h-dvh bg-void lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Cinematic panel */}
      <aside className="relative isolate flex min-h-[15rem] flex-col justify-between overflow-hidden p-5 sm:p-8 lg:min-h-dvh lg:p-12">
        <img
          src={campusSunset}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover object-[62%_center] brightness-[1.05]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,rgba(7,6,12,0.82),rgba(7,6,12,0.45)_45%,rgba(7,6,12,0.9))]"
        />

        <Link to="/login" className="flex items-center gap-2.5" aria-label="Orbit">
          <OrbitMark className="size-8" />
          <span className="font-display text-sm font-semibold tracking-[0.24em] text-ice">ORBIT</span>
        </Link>

        <div className="mt-10 hidden lg:block">
          <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-lavender">COMSATS University</p>
          <h1 className="mt-3 max-w-md font-display text-4xl font-semibold leading-[1.1] text-ice">
            Your campus,
            <br />
            <span className="text-gradient">in one orbit.</span>
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ice/70">
            Fees, registration, date sheets and results. One secure place for your academic year.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2 text-[0.6875rem] text-ice/80">
            {['Fee challans', 'Seat-safe registration', 'Online exams'].map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/40 px-3 py-1.5 backdrop-blur-md"
              >
                <ShieldCheck className="size-3 text-cyan" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 hidden text-[0.625rem] uppercase tracking-[0.18em] text-lavender/70 lg:block">
          Academia of your Own
        </p>
      </aside>

      {/* Form panel */}
      <main className="relative flex items-center justify-center overflow-hidden px-4 py-8 sm:px-8 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(160,32,240,0.16),transparent_55%),radial-gradient(ellipse_at_20%_90%,rgba(255,52,125,0.1),transparent_50%)]"
        />
        <div className="relative w-full max-w-[26rem]">
          <div className="glass rounded-panel p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-lavender-dim">
              <Sparkles className="size-3.5 text-magenta" />
              Student and admin portal
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ice">Welcome back</h2>
            <p className="mt-1 text-sm text-lavender">Sign in with your roll number or email.</p>

            {login.isError ? (
              <Alert tone="error" title="Could not sign in" className="mt-4">
                {errorMessage(login.error)}
              </Alert>
            ) : null}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
              <Field
                id="identifier"
                label="Roll number or email"
                placeholder="CIIT/SP24/BSCS-0142"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                error={errors.identifier?.message}
                {...register('identifier')}
              />

              <Field
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password?.message}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="grid size-9 place-items-center rounded-full text-lavender-dim transition hover:text-ice"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
                {...register('password')}
              />

              <Button
                type="submit"
                disabled={login.isPending}
                className="w-full"
                aria-busy={login.isPending}
              >
                {login.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5 text-[0.6875rem]">
              <span className="text-lavender-dim">No account needed to check a challan.</span>
              <Link to="/verify-challan" className="font-semibold text-[#e4b8ff] hover:text-ice">
                Verify challan
              </Link>
            </div>
          </div>

          <div className="mt-4 rounded-card border border-line bg-white/[0.03] p-3.5">
            <p className="text-[0.625rem] uppercase tracking-[0.16em] text-lavender-dim">Demo accounts</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('student')}
                className="rounded-control border border-line bg-void/40 px-3 py-2 text-left transition hover:border-neon/40 hover:bg-neon/10"
              >
                <span className="block text-[0.75rem] font-semibold text-ice">Student</span>
                <span className="block truncate text-[0.625rem] text-lavender-dim">fatir.imtiaz@orbit.edu</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="rounded-control border border-line bg-void/40 px-3 py-2 text-left transition hover:border-neon/40 hover:bg-neon/10"
              >
                <span className="block text-[0.75rem] font-semibold text-ice">Admin</span>
                <span className="block truncate text-[0.625rem] text-lavender-dim">admin@orbit.edu</span>
              </button>
            </div>
            <p className="mt-2 text-[0.625rem] leading-relaxed text-lavender-dim">
              Click a card to fill the form. Passwords are in the README.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
