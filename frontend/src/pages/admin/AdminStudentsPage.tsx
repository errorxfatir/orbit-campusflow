import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'

type Student = {
  id: string
  name: string
  rollNumber: string
  email: string
  semester: number
  department: string
  isFeeDefaulter: boolean
  challan: { challanNumber: string; status: 'generated' | 'paid' | 'rejected'; amount: number } | null
  registrations: number
}

type Response = {
  data: Student[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}

export function AdminStudentsPage() {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({
    name: '',
    rollNumber: '',
    email: '',
    semester: '1',
    department: 'Computer Science',
  })
  const queryClient = useQueryClient()
  const toast = useToast()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['admin', 'students', query, page],
    queryFn: () =>
      api.get<Response>(`/admin/students?page=${page}&pageSize=12&q=${encodeURIComponent(query)}`),
    placeholderData: keepPreviousData,
  })

  const flag = useMutation({
    mutationFn: (student: Student) =>
      api.patch('/admin/students/' + student.id, { isFeeDefaulter: !student.isFeeDefaulter }),
    onSuccess: (_data, student) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] })
      toast.show(
        student.isFeeDefaulter
          ? `${student.name} is no longer flagged.`
          : `${student.name} is flagged as a fee defaulter.`,
        'success',
      )
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const create = useMutation({
    mutationFn: () =>
      api.post<{ message: string }>('/admin/students', {
        name: draft.name.trim(),
        rollNumber: draft.rollNumber.trim(),
        email: draft.email.trim(),
        semester: Number(draft.semester),
        department: draft.department.trim(),
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] })
      toast.show(response.message, 'success')
      setDraft({ name: '', rollNumber: '', email: '', semester: '1', department: 'Computer Science' })
      setAdding(false)
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const canCreate =
    draft.name.trim().length >= 2 &&
    draft.rollNumber.trim().length >= 4 &&
    draft.email.includes('@') &&
    draft.department.trim().length >= 2 &&
    !create.isPending

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl text-ice">Students</h1>
          <p className="mt-1 text-xs text-lavender">
            Directory with fee status, registrations and the defaulter flag.
          </p>
        </div>
        <div className="flex w-full flex-wrap items-end justify-end gap-2 sm:w-auto">
        <Button size="sm" variant="soft" onClick={() => setAdding((value) => !value)}>
          <UserPlus className="size-3.5" />
          {adding ? 'Close' : 'Add student'}
        </Button>
        <form
          className="relative w-full sm:w-72"
          onSubmit={(event) => {
            event.preventDefault()
            setPage(1)
            setQuery(search.trim())
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-lavender-dim" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, roll number or email"
            aria-label="Search students"
            className="h-9 w-full rounded-control border border-line bg-void/60 pl-9 pr-3 text-xs text-ice outline-none placeholder:text-lavender-dim focus:border-neon/60"
          />
        </form>
        </div>
      </div>

      {adding ? (
        <Card className="mt-4 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ice">New student</h2>
          <p className="mt-1 text-[0.6875rem] text-lavender-dim">
            The account starts on the password Orbit@123. The student can change it on the profile
            page.
          </p>
          <form
            className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (canCreate) create.mutate()
            }}
          >
            <Field
              id="new-student-name"
              label="Full name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              required
            />
            <Field
              id="new-student-roll"
              label="Roll number"
              value={draft.rollNumber}
              onChange={(event) => setDraft({ ...draft, rollNumber: event.target.value })}
              placeholder="CIIT/SP24/BSCS-0143"
              required
            />
            <Field
              id="new-student-email"
              label="Email"
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              placeholder="student@orbit.edu"
              required
            />
            <Field
              id="new-student-department"
              label="Department"
              value={draft.department}
              onChange={(event) => setDraft({ ...draft, department: event.target.value })}
              required
            />
            <div>
              <label htmlFor="new-student-semester" className="mb-1.5 block text-xs font-medium text-lavender">
                Semester
              </label>
              <select
                id="new-student-semester"
                value={draft.semester}
                onChange={(event) => setDraft({ ...draft, semester: event.target.value })}
                className="h-11 w-full rounded-control border border-line bg-void/60 px-3.5 text-sm text-ice outline-none transition focus:border-neon/60 focus:ring-2 focus:ring-neon/20"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => (
                  <option key={value} value={value}>
                    Semester {value}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" size="md" disabled={!canCreate} className="w-full">
                {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                Add student
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="mt-4 overflow-hidden">
        {isPending ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-5">
            <Alert tone="error" title="Students did not load">
              {errorMessage(error)}
            </Alert>
          </div>
        ) : data && data.data.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Users className="size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No student matches</p>
            <p className="mt-1 text-xs text-lavender-dim">Try another name or roll number.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[0.625rem] uppercase tracking-[0.12em] text-lavender-dim">
                    <th className="px-4 py-3 font-medium">Student</th>
                    <th className="px-4 py-3 font-medium">Semester</th>
                    <th className="px-4 py-3 font-medium">Fee</th>
                    <th className="px-4 py-3 text-right font-medium">Courses</th>
                    <th className="px-4 py-3 text-right font-medium">Defaulter</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.data.map((student) => (
                    <tr key={student.id} className="border-b border-line/60 last:border-0">
                      <td className="px-4 py-3">
                        <p className="text-ice">{student.name}</p>
                        <p className="text-[0.625rem] text-lavender-dim">{student.rollNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-lavender">
                        {student.semester} · {student.department}
                      </td>
                      <td className="px-4 py-3">
                        {student.challan ? (
                          <Badge
                            tone={
                              student.challan.status === 'paid'
                                ? 'cyan'
                                : student.challan.status === 'rejected'
                                  ? 'pink'
                                  : 'amber'
                            }
                          >
                            {student.challan.status}
                          </Badge>
                        ) : (
                          <Badge tone="neutral">none</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-lavender">
                        {student.registrations}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => flag.mutate(student)}
                          disabled={flag.isPending}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.625rem] font-semibold ring-1 ring-inset transition',
                            student.isFeeDefaulter
                              ? 'bg-pink/15 text-[#8c2a1e] ring-pink/30 hover:bg-pink/20'
                              : 'bg-carbon/[0.05] text-lavender ring-line hover:text-ice',
                          )}
                        >
                          {student.isFeeDefaulter ? (
                            <ShieldAlert className="size-3" />
                          ) : (
                            <ShieldCheck className="size-3" />
                          )}
                          {student.isFeeDefaulter ? 'Flagged' : 'Clear'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data ? (
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[0.6875rem] text-lavender-dim">
                <span>
                  {data.meta.total} students · page {data.meta.page} of {data.meta.totalPages}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={data.meta.page <= 1}
                    className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="size-3.5" /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.min(data.meta.totalPages, value + 1))}
                    disabled={data.meta.page >= data.meta.totalPages}
                    className="inline-flex items-center gap-1 rounded-control border border-line px-2.5 py-1.5 disabled:opacity-40"
                  >
                    Next <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </Card>
    </div>
  )
}
