import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Loader2, Printer } from 'lucide-react'
import { api, errorMessage } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import type { GradeRow, ResultSemester } from '@/types/academics'

type Transcript = {
  student: {
    name: string
    rollNumber: string
    email: string
    semester: number
    department: string
    isFeeDefaulter: boolean
  } | null
  semesters: ResultSemester[]
  cgpa: number
  totalCredits: number
  publishedResults: number
  scale: GradeRow[]
  attendance: { held: number; attended: number; percent: number }
  issuedAt: string
}

/** A printable one-page record of results. It prints as it looks on screen. */
export function TranscriptPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['transcript'],
    queryFn: () => api.get<Transcript>('/academics/transcript'),
  })

  return (
    <div className="min-h-dvh bg-void px-4 pb-16 pt-6 print:bg-white print:px-0 print:pt-0">
      <div className="mx-auto w-full max-w-[820px]">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Link
            to="/results"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-lavender transition hover:text-ice"
          >
            <ArrowLeft className="size-3.5" /> Back to results
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-carbon px-4 text-[0.75rem] font-medium text-paper transition hover:bg-neon"
          >
            <Printer className="size-3.5" /> Print or save as PDF
          </button>
        </div>

        {isPending ? (
          <p className="mt-10 flex items-center gap-2 text-xs text-lavender print:hidden">
            <Loader2 className="size-3.5 animate-spin" /> Building your transcript…
          </p>
        ) : isError ? (
          <p className="mt-10 text-xs text-[#8c2a1e]">{errorMessage(error)}</p>
        ) : data && data.student ? (
          <article className="mt-4 rounded-card border border-line bg-ink p-6 text-ice print:mt-0 print:rounded-none print:border-0 print:p-0 print:text-black">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4 print:border-black/20">
              <div>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.24em] text-lavender-dim print:text-black/60">
                  COMSATS · CampusFlow
                </p>
                <h1 className="mt-1 font-display text-2xl">Academic transcript</h1>
                <p className="mt-1 text-xs text-lavender print:text-black/70">
                  Issued {formatDate(data.issuedAt)} · published results only
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold">{data.student.name}</p>
                <p className="text-lavender-dim print:text-black/70">{data.student.rollNumber}</p>
                <p className="text-lavender-dim print:text-black/70">
                  Semester {data.student.semester} · {data.student.department}
                </p>
              </div>
            </header>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'CGPA', value: data.cgpa.toFixed(2) },
                { label: 'Credits', value: String(data.totalCredits) },
                {
                  label: 'Attendance',
                  value: data.attendance.held ? `${data.attendance.percent}%` : '—',
                },
              ].map((item) => (
                <div key={item.label} className="rounded-card border border-line px-3 py-2 print:border-black/20">
                  <p className="text-[0.5625rem] uppercase tracking-[0.14em] text-lavender-dim print:text-black/60">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-display text-lg">{item.value}</p>
                </div>
              ))}
            </div>

            {data.semesters.length === 0 ? (
              <p className="mt-6 text-xs text-lavender-dim print:text-black/70">
                No result is published yet. This transcript becomes complete when your teachers
                publish each paper.
              </p>
            ) : (
              data.semesters.map((semester) => (
                <section key={semester.semester} className="mt-5 break-inside-avoid">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Semester {semester.semester}</h2>
                    <p className="text-[0.6875rem] text-lavender print:text-black/70">
                      GPA {semester.gpa.toFixed(2)} · CGPA {semester.runningCgpa.toFixed(2)} ·{' '}
                      {semester.credits} credits
                    </p>
                  </div>

                  <table className="mt-2 w-full border-collapse text-left text-[0.6875rem]">
                    <thead>
                      <tr className="border-b border-line text-[0.5625rem] uppercase tracking-[0.1em] text-lavender-dim print:border-black/30 print:text-black/60">
                        <th className="py-1.5 font-medium">Code</th>
                        <th className="py-1.5 font-medium">Course</th>
                        <th className="py-1.5 text-right font-medium">Marks</th>
                        <th className="py-1.5 text-right font-medium">Grade</th>
                        <th className="py-1.5 text-right font-medium">Points</th>
                        <th className="py-1.5 text-right font-medium">Credits</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semester.courses.map((row) => (
                        <tr key={row.course.id} className="border-b border-line/50 print:border-black/10">
                          <td className="py-1.5 font-medium">{row.course.code}</td>
                          <td className="py-1.5">{row.course.title}</td>
                          <td className="py-1.5 text-right tabular-nums">
                            {row.marks}/{row.totalMarks}
                          </td>
                          <td className="py-1.5 text-right font-semibold">{row.grade}</td>
                          <td className="py-1.5 text-right tabular-nums">{row.points.toFixed(2)}</td>
                          <td className="py-1.5 text-right tabular-nums">{row.course.creditHours}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ))
            )}

            <footer className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3 text-[0.625rem] text-lavender-dim print:border-black/20 print:text-black/60">
              <p>
                This copy is generated by Orbit from the campus database. A signed copy from the
                registrar is the official one.
              </p>
              <p className="text-right">
                Printed {formatDateTime(data.issuedAt)}
                <br />
                {data.student.email}
              </p>
            </footer>
          </article>
        ) : null}
      </div>
    </div>
  )
}
