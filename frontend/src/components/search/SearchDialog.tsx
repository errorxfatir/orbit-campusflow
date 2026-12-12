import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BookOpen, FileText, Library, Search, X } from 'lucide-react'
import { primaryNav } from '@/config/navigation'
import { resources } from '@/data/resources'
import { api } from '@/lib/api'
import type { CourseListResponse } from '@/types/registration'

type Props = { open: boolean; onClose: () => void }

type Row = { id: string; title: string; subtitle: string; to: string; kind: 'page' | 'course' | 'resource' }

/** Ctrl/Cmd + K palette: pages, live course search and library items. */
export function SearchDialog({ open, onClose }: Props) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [term, setTerm] = useState('')
  const [debounced, setDebounced] = useState('')
  // A new onClose on every render would reset the box and drop the typed text.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(term.trim()), 220)
    return () => window.clearTimeout(id)
  }, [term])

  useEffect(() => {
    if (!open) return
    setTerm('')
    setDebounced('')
    const id = window.setTimeout(() => inputRef.current?.focus(), 40)
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open])

  const courses = useQuery({
    queryKey: ['search', 'courses', debounced],
    enabled: open && debounced.length >= 2,
    queryFn: () =>
      api.get<CourseListResponse>(`/courses?pageSize=6&q=${encodeURIComponent(debounced)}`),
    staleTime: 20_000,
  })

  const rows = useMemo<Row[]>(() => {
    const q = debounced.toLowerCase()
    const pages: Row[] = primaryNav
      .filter((item) => !q || item.label.toLowerCase().includes(q))
      .map((item) => ({
        id: `page-${item.to}`,
        title: item.label,
        subtitle: 'Page',
        to: item.to,
        kind: 'page',
      }))

    const library: Row[] = resources
      .filter(
        (resource) =>
          q &&
          [resource.title, resource.course, resource.courseTitle].join(' ').toLowerCase().includes(q),
      )
      .slice(0, 4)
      .map((resource) => ({
        id: `res-${resource.id}`,
        title: resource.title,
        subtitle: `${resource.course} · ${resource.courseTitle}`,
        to: '/resources',
        kind: 'resource',
      }))

    const found: Row[] =
      courses.data?.data.map((course) => ({
        id: `course-${course.id}`,
        title: `${course.code} — ${course.title}`,
        subtitle: `${course.creditHours} credits · ${course.enrolledCount}/${course.totalSeats} seats`,
        to: '/registration',
        kind: 'course',
      })) ?? []

    return [...found, ...library, ...pages].slice(0, 9)
  }, [debounced, courses.data])

  if (!open) return null

  const go = (row: Row) => {
    navigate(row.to)
    onClose()
  }

  const iconFor = (kind: Row['kind']) => (kind === 'course' ? BookOpen : kind === 'resource' ? Library : FileText)

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 bg-void/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Orbit"
        className="glass-raised relative w-full max-w-xl overflow-hidden rounded-panel shadow-card"
      >
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            if (rows[0]) go(rows[0])
          }}
          className="flex items-center gap-2 border-b border-line px-4"
        >
          <Search className="size-4 shrink-0 text-lavender-dim" />
          <input
            ref={inputRef}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search pages, courses, notes…"
            aria-label="Search pages, courses and resources"
            className="h-13 min-w-0 flex-1 bg-transparent py-4 text-sm text-ice outline-none placeholder:text-lavender-dim"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-7 place-items-center rounded-full text-lavender-dim transition hover:bg-white/10 hover:text-ice"
          >
            <X className="size-4" />
          </button>
        </form>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {rows.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-lavender-dim">
              Nothing matches “{debounced}”. Try a course code or a page name.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {rows.map((row) => {
                const Icon = iconFor(row.kind)
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => go(row)}
                      className="flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-control bg-white/[0.05] text-magenta ring-1 ring-inset ring-white/10">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.8125rem] font-medium text-ice">{row.title}</span>
                        <span className="block truncate text-[0.625rem] text-lavender-dim">{row.subtitle}</span>
                      </span>
                      <ArrowRight className="size-3.5 shrink-0 text-lavender-dim" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <p className="border-t border-line px-3 py-2 text-[0.5625rem] text-lavender-dim">
          Enter opens the first result · Esc closes · Ctrl + K opens this from anywhere
        </p>
      </div>
    </div>
  )
}
