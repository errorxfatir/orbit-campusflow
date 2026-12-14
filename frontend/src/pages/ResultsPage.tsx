import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { GraduationCap, Loader2, Printer } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { ResultsResponse } from '@/types/academics'

export function ResultsPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ['results'],
    queryFn: () => api.get<ResultsResponse>('/results/my'),
  })

  return (
    <div className="pt-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-xl text-ice">My results</h1>
          <p className="text-xs text-lavender">
            Published exams only. Each course counts once, weighted by its credit hours.
          </p>
        </div>
        <Link
          to="/transcript"
          className="inline-flex h-8 items-center gap-1.5 rounded-[0.6rem] border border-line px-3 text-xs font-medium text-lavender transition hover:text-ice"
        >
          <Printer className="size-3.5" /> Printable transcript
        </Link>
      </div>

      {isPending ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-28 rounded-card" />
          <Skeleton className="h-40 rounded-card" />
        </div>
      ) : isError ? (
        <Card className="mt-4 p-4">
          <p className="text-xs text-[#8c2a1e]">{errorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#94401f]"
          >
            <Loader2 className="size-3.5" /> Try again
          </button>
        </Card>
      ) : data ? (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-[0.625rem] uppercase tracking-[0.14em] text-lavender-dim">Overall CGPA</p>
              <p className="mt-1 font-display text-3xl text-gradient">
                {data.cgpa.toFixed(2)}
              </p>
              <p className="mt-1 text-[0.625rem] text-lavender-dim">out of 4.00</p>
            </Card>
            <Card className="p-4">
              <p className="text-[0.625rem] uppercase tracking-[0.14em] text-lavender-dim">Credits counted</p>
              <p className="mt-1 font-display text-3xl text-ice">{data.totalCredits}</p>
              <p className="mt-1 text-[0.625rem] text-lavender-dim">published courses</p>
            </Card>
            <Card className="p-4">
              <p className="text-[0.625rem] uppercase tracking-[0.14em] text-lavender-dim">Published results</p>
              <p className="mt-1 font-display text-3xl text-ice">{data.publishedResults}</p>
              <p className="mt-1 text-[0.625rem] text-lavender-dim">exam papers</p>
            </Card>
          </div>

          {data.semesters.length === 0 ? (
            <div className="glass mt-4 flex flex-col items-center rounded-card px-6 py-14 text-center">
              <GraduationCap className="size-6 text-magenta" />
              <p className="mt-3 text-sm font-semibold text-ice">No published results yet</p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-lavender-dim">
                When a teacher publishes results for your exam, your marks, GPA and CGPA appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {data.semesters.map((semester) => (
                <Card key={semester.semester} className="overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-ice">Semester {semester.semester}</p>
                      <p className="text-[0.625rem] text-lavender-dim">{semester.credits} credit hours</p>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <p className="text-[0.5625rem] uppercase tracking-wide text-lavender-dim">GPA</p>
                        <p className="font-display text-lg text-ice">{semester.gpa.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-[0.5625rem] uppercase tracking-wide text-lavender-dim">CGPA</p>
                        <p className="font-display text-lg text-[#94401f]">
                          {semester.runningCgpa.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[0.5625rem] uppercase tracking-[0.1em] text-lavender-dim">
                          <th className="px-4 py-2 font-medium">Course</th>
                          <th className="px-4 py-2 text-right font-medium">Marks</th>
                          <th className="px-4 py-2 text-right font-medium">%</th>
                          <th className="px-4 py-2 text-right font-medium">Grade</th>
                          <th className="px-4 py-2 text-right font-medium">Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {semester.courses.map((row) => (
                          <tr key={row.course.id} className="border-t border-line/60">
                            <td className="px-4 py-2.5">
                              <p className="font-medium text-ice">{row.course.code}</p>
                              <p className="text-[0.625rem] text-lavender-dim">{row.course.title}</p>
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-lavender">
                              {row.marks}/{row.totalMarks}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-lavender">
                              {row.percent.toFixed(1)}%
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <span
                                className={cn(
                                  'inline-flex min-w-8 justify-center rounded-full px-2 py-0.5 text-[0.625rem] font-semibold',
                                  row.points >= 3
                                    ? 'bg-cyan/15 text-[#2f6149] ring-1 ring-inset ring-cyan/30'
                                    : row.points >= 2
                                      ? 'bg-amber/15 text-[#7a5a24] ring-1 ring-inset ring-amber/30'
                                      : 'bg-pink/15 text-[#8c2a1e] ring-1 ring-inset ring-pink/30',
                                )}
                              >
                                {row.grade}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-ice">
                              {row.points.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <Card className="mt-4 p-4">
            <p className="text-sm font-semibold text-ice">Grading scale</p>
            <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
              One grade per course. Multiple exams are summed, then weighted by credit hours.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {data.scale.map((row) => (
                <div
                  key={row.grade}
                  className="flex items-center justify-between rounded-control bg-carbon/[0.03] px-2.5 py-1.5 text-[0.625rem] ring-1 ring-inset ring-line[0.06]"
                >
                  <span className="font-semibold text-ice">{row.grade}</span>
                  <span className="text-lavender-dim">{row.min}+</span>
                  <span className="tabular-nums text-lavender">{row.points.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : null}
    </div>
  )
}
