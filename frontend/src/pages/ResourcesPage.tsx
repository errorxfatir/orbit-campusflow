import { useMemo, useState } from 'react'
import { Download, FileText, FlaskConical, Library, Search, ScrollText } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { kindLabel, resourceKinds, resources } from '@/data/resources'
import type { Resource, ResourceKind } from '@/data/resources'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const kindIcon: Record<ResourceKind, typeof FileText> = {
  notes: FileText,
  paper: ScrollText,
  lab: FlaskConical,
  book: Library,
}

function download(resource: Resource) {
  const text = [
    `Orbit — ${resource.title}`,
    `Course: ${resource.course} ${resource.courseTitle}`,
    `Type: ${kindLabel[resource.kind]} · ${resource.pages} pages · updated ${formatDate(resource.updated)}`,
    '',
    resource.description,
    '',
    'Study copy exported from the Orbit campus portal.',
  ].join('\n')

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${resource.course}-${resource.id}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

/** Library of notes, past papers and lab manuals with search and filters. */
export function ResourcesPage() {
  const [term, setTerm] = useState('')
  const [kind, setKind] = useState<ResourceKind | 'all'>('all')
  const [open, setOpen] = useState<Resource | null>(null)

  const filtered = useMemo(() => {
    const q = term.trim().toLowerCase()
    return resources.filter((resource) => {
      const matchesKind = kind === 'all' || resource.kind === kind
      if (!matchesKind) return false
      if (!q) return true
      return [resource.title, resource.course, resource.courseTitle, resource.description]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [term, kind])

  return (
    <div className="pt-4">
      <h1 className="font-display text-xl font-semibold text-ice">Resources</h1>
      <p className="text-xs text-lavender">
        Notes, past papers and lab manuals for semester 5. {resources.length} items in the library.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-lavender-dim" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search by course, title or keyword"
            aria-label="Search resources"
            className="h-10 w-full rounded-control border border-line bg-void/60 pl-9 pr-3 text-xs text-ice outline-none placeholder:text-lavender-dim focus:border-neon/60 focus:ring-2 focus:ring-neon/20"
          />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {resourceKinds.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              aria-pressed={kind === item.id}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1.5 text-[0.6875rem] font-semibold transition',
                kind === item.id
                  ? 'bg-gradient-to-r from-neon to-magenta text-white'
                  : 'bg-white/[0.05] text-lavender ring-1 ring-inset ring-white/10 hover:text-ice',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[0.6875rem] text-lavender-dim">
        {filtered.length} of {resources.length} items
      </p>

      <div className="mt-2 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="glass col-span-full rounded-card px-6 py-12 text-center">
            <Search className="mx-auto size-5 text-magenta" />
            <p className="mt-2 text-sm font-semibold text-ice">No resource matches</p>
            <p className="mt-1 text-xs text-lavender-dim">Try a course code such as CSC301, or clear the filter.</p>
          </div>
        ) : (
          filtered.map((resource) => {
            const Icon = kindIcon[resource.kind]
            return (
              <Card key={resource.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-control bg-neon/12 text-[#e4b8ff] ring-1 ring-inset ring-neon/25">
                    <Icon className="size-4" />
                  </span>
                  <Badge tone="neutral">{kindLabel[resource.kind]}</Badge>
                </div>
                <div>
                  <p className="text-[0.8125rem] font-semibold leading-snug text-ice">{resource.title}</p>
                  <p className="mt-0.5 text-[0.625rem] text-lavender-dim">
                    {resource.course} · {resource.courseTitle}
                  </p>
                </div>
                <p className="line-clamp-2 text-[0.6875rem] leading-relaxed text-lavender">
                  {resource.description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="text-[0.625rem] text-lavender-dim">
                    {resource.pages} pages · {formatDate(resource.updated)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(resource)}
                    className="text-[0.6875rem] font-semibold text-[#e4b8ff] transition hover:text-ice"
                  >
                    Open
                  </button>
                </div>
              </Card>
            )
          })
        )}
      </div>

      <Modal
        open={Boolean(open)}
        title={open?.title ?? ''}
        description={open ? `${open.course} · ${open.courseTitle}` : undefined}
        onClose={() => setOpen(null)}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(null)}>
              Close
            </Button>
            <Button size="sm" onClick={() => (open ? download(open) : undefined)}>
              <Download className="size-3.5" /> Download study copy
            </Button>
          </>
        }
      >
        {open ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="violet">{kindLabel[open.kind]}</Badge>
              <Badge tone="neutral">{open.pages} pages</Badge>
              <Badge tone="neutral">Updated {formatDate(open.updated)}</Badge>
            </div>
            <p className="text-xs leading-relaxed text-lavender">{open.description}</p>
            <p className="rounded-control bg-white/[0.03] px-3 py-2 text-[0.625rem] leading-relaxed text-lavender-dim">
              The full print copy is at the library desk under {open.course}. The download is a text study copy for
              revision.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
