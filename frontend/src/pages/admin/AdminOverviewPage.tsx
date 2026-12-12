import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, ClipboardList, Receipt, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useMe } from '@/hooks/useAuth'

export function AdminOverviewPage() {
  const { data: user } = useMe()
  const firstName = user?.name.split(' ')[0] ?? 'Administrator'

  return (
    <div>
      <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-lavender-dim">Admin console</p>
      <h1 className="mt-1 font-display text-xl font-semibold text-ice">Welcome, {firstName}</h1>
      <p className="mt-1 text-xs text-lavender">
        Start with fee challans. The rest of the admin tools follow in later phases.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/challans"
          className="glass group flex items-center gap-4 rounded-card p-4 transition hover:border-line-strong hover:shadow-glow-neon"
        >
          <span className="grid size-10 place-items-center rounded-control bg-neon/15 text-[#e4b8ff] ring-1 ring-inset ring-neon/30">
            <Receipt className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ice">Challan management</p>
            <p className="text-[0.6875rem] text-lavender-dim">Search, filter and reject challans.</p>
          </div>
          <ArrowRight className="size-4 text-lavender-dim transition group-hover:translate-x-0.5 group-hover:text-ice" />
        </Link>

        {[
          { title: 'Students', note: 'Search by name or roll number.', icon: Users },
          { title: 'Courses', note: 'Seats, capacity and registration.', icon: BookOpen },
          { title: 'Registrations', note: 'Per-course lists and CSV export.', icon: ClipboardList },
        ].map((item) => (
          <Card key={item.title} className="flex items-center gap-4 p-4 opacity-70">
            <span className="grid size-10 place-items-center rounded-control bg-white/[0.05] text-lavender-dim ring-1 ring-inset ring-white/10">
              <item.icon className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ice">{item.title}</p>
              <p className="text-[0.6875rem] text-lavender-dim">{item.note}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
