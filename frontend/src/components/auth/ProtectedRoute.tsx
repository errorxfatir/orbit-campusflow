import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { OrbitMark } from '@/components/brand/OrbitMark'
import { Button } from '@/components/ui/Button'
import { useMe } from '@/hooks/useAuth'
import type { Role } from '@/types/api'

/**
 * Blocks a page until the session is known. The API enforces the same rules;
 * this guard only decides what the student or admin sees.
 */
export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode
  roles?: Role[]
}) {
  const { data: user, isPending, isError, refetch } = useMe()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="grid min-h-dvh place-items-center bg-void" role="status" aria-label="Checking your session">
        <div className="flex flex-col items-center gap-3">
          <OrbitMark className="size-10 animate-breathe" />
          <p className="text-xs text-lavender-dim">Checking your session…</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="grid min-h-dvh place-items-center bg-void px-4">
        <div className="glass max-w-sm rounded-panel p-6 text-center">
          <AlertCircle className="mx-auto size-6 text-pink" />
          <h1 className="mt-3 text-sm font-semibold text-ice">Cannot reach Orbit</h1>
          <p className="mt-1 text-xs text-lavender">The server did not answer. Check the API and try again.</p>
          <Button className="mt-4" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <AccessDenied />
  }

  return <>{children}</>
}

export function AccessDenied() {
  return (
    <div className="grid min-h-dvh place-items-center bg-void px-4">
      <div className="glass w-full max-w-md rounded-panel p-7 text-center" role="alert">
        <p className="font-display text-4xl font-semibold text-gradient">403</p>
        <h1 className="mt-2 text-lg font-semibold text-ice">Access denied</h1>
        <p className="mt-2 text-sm leading-relaxed text-lavender">
          This area is for university administrators. Your account does not have permission to open it.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="soft" onClick={() => window.history.back()}>
            Go back
          </Button>
          <Button onClick={() => window.location.assign('/')}>Go to my dashboard</Button>
        </div>
      </div>
    </div>
  )
}
