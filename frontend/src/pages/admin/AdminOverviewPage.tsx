import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ArrowRight, CalendarClock, Receipt, Users, Wallet } from 'lucide-react'
import { AdminHelpCard } from '@/components/admin/AdminHelpCard'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Window } from '@/types/registration'

type Stats = {
  students: number
  paidChallans: number
  unpaidChallans: number
  registrationsToday: number
  publishedResults: number
  window: Window | null
  nearlyFull: { id: string; code: string; title: string; totalSeats: number; enrolledCount: number }[]
  dateSheetConflicts: number
  clashes: { message: string }[]
}

export function AdminOverviewPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<Stats>('/admin/stats'),
  })

  return (
    <div>
      <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-lavender-dim">Admin console</p>
      <h1 className="mt-1 font-display text-xl text-ice">Overview</h1>
      <p className="mt-1 text-xs text-lavender">Today at a glance. Every number comes from the database.</p>

      {isError ? (
        <Alert tone="error" title="Stats did not load" className="mt-4">
          Refresh the page to try again.
        </Alert>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {isPending
          ? Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="mt-3 h-7 w-12" />
              </Card>
            ))
          : data && (
              <>
                {[
                  { label: 'Students', value: data.students, icon: Users, tint: 'text-[#94401f]' },
                  { label: 'Paid challans', value: data.paidChallans, icon: Wallet, tint: 'text-cyan' },
                  { label: 'Unpaid challans', value: data.unpaidChallans, icon: Receipt, tint: 'text-amber' },
                  { label: 'Registrations today', value: data.registrationsToday, icon: CalendarClock, tint: 'text-pink' },
                ].map((item) => (
                  <Card key={item.label} className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">{item.label}</p>
                      <item.icon className={`size-4 ${item.tint}`} />
                    </div>
                    <p className="mt-2 font-display text-2xl text-ice">{item.value}</p>
                  </Card>
                ))}
              </>
            )}
      </div>

      {data && data.dateSheetConflicts > 0 ? (
        <Alert tone="error" title={`${data.dateSheetConflicts} date sheet clash${data.dateSheetConflicts === 1 ? '' : 'es'}`} className="mt-3">
          {data.clashes[0]?.message} Publishing stays blocked until this is fixed.
        </Alert>
      ) : null}

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ice">Registration window</p>
            <Link to="/admin/window" className="text-[0.625rem] font-semibold text-[#94401f]">
              Manage
            </Link>
          </div>
          {data?.window ? (
            <div className="mt-2 text-xs text-lavender">
              <p>
                Semester {data.window.semester} is{' '}
                <span className={data.window.isOpen ? 'text-cyan' : 'text-[#8c2a1e]'}>
                  {data.window.isOpen ? 'open' : 'closed'}
                </span>
              </p>
              <p className="mt-1 text-[0.625rem] text-lavender-dim">
                {formatDate(data.window.startTime)} → {formatDate(data.window.endTime)}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-lavender-dim">No window configured.</p>
          )}
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold text-ice">Courses nearly full</p>
          {data?.nearlyFull.length ? (
            <ul className="mt-2 space-y-1.5">
              {data.nearlyFull.map((course) => (
                <li key={course.id} className="flex items-center justify-between text-xs">
                  <span className="text-lavender">
                    {course.code} · {course.title}
                  </span>
                  <span className="font-medium text-ice">
                    {course.enrolledCount}/{course.totalSeats}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-lavender-dim">Every course still has more than 5 seats free.</p>
          )}
        </Card>
      </div>

      <AdminHelpCard />

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/challans"
          className="glass group flex items-center gap-3 rounded-card p-4 transition hover:border-line-strong"
        >
          <span className="grid size-9 place-items-center rounded-control bg-neon/15 text-[#94401f]">
            <Receipt className="size-4" />
          </span>
          <span className="flex-1 text-sm font-semibold text-ice">Challan management</span>
          <ArrowRight className="size-4 text-lavender-dim group-hover:text-ice" />
        </Link>
        <Link
          to="/admin/exams"
          className="glass group flex items-center gap-3 rounded-card p-4 transition hover:border-line-strong"
        >
          <span className="grid size-9 place-items-center rounded-control bg-neon/15 text-[#94401f]">
            <AlertTriangle className="size-4" />
          </span>
          <span className="flex-1 text-sm font-semibold text-ice">Exams and date sheet</span>
          <ArrowRight className="size-4 text-lavender-dim group-hover:text-ice" />
        </Link>
      </div>
    </div>
  )
}
