import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ListChecks, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { initialTodos, type Priority, type Todo } from '@/data/dashboard'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'orbit.todos.v1'

const priorityStyle: Record<Priority, { dot: string; label: string }> = {
  high: { dot: 'bg-pink', label: 'High priority' },
  medium: { dot: 'bg-amber', label: 'Medium priority' },
  low: { dot: 'bg-lavender-dim', label: 'Low priority' },
}

function loadTodos(): Todo[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialTodos
    const parsed: unknown = JSON.parse(raw)
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as Todo).id === 'string' &&
          typeof (item as Todo).title === 'string' &&
          typeof (item as Todo).done === 'boolean',
      )
    ) {
      return parsed as Todo[]
    }
  } catch {
    // Corrupt or unavailable storage: fall back to the starter list.
  }
  return initialTodos
}

export function TodoCard({ className }: { className?: string }) {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const inputRef = useRef<HTMLInputElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  const done = todos.filter((todo) => todo.done).length
  const percent = todos.length ? Math.round((done / todos.length) * 100) : 0

  function toggle(id: string) {
    setTodos((current) =>
      current.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    )
  }

  function remove(id: string) {
    setTodos((current) => current.filter((todo) => todo.id !== id))
  }

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = title.trim()
    if (!value) return
    setTodos((current) => [
      { id: `t${Date.now()}`, title: value, done: false, priority },
      ...current,
    ])
    setTitle('')
    setPriority('medium')
    setAdding(false)
  }

  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <CardHeader
        icon={<ListChecks className="size-4" />}
        title="To-do list"
        hint={todos.length ? `${done} of ${todos.length} done today` : 'Your personal tasks'}
        action={
          <button
            type="button"
            onClick={() => setAdding((value) => !value)}
            aria-expanded={adding}
            className="inline-flex items-center gap-1 rounded-full border border-neon/30 bg-neon/10 px-2.5 py-1 text-[0.6875rem] font-semibold text-[#e4b8ff] transition hover:bg-neon/20 hover:text-ice"
          >
            {adding ? <X className="size-3" /> : <Plus className="size-3" />}
            {adding ? 'Cancel' : 'Add task'}
          </button>
        }
      />

      <div className="mt-3 flex flex-1 flex-col px-5 pb-5">
        <AnimatePresence initial={false}>
          {adding ? (
            <motion.form
              onSubmit={add}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mb-2 overflow-hidden"
            >
              <label htmlFor="new-task" className="sr-only">
                Task name
              </label>
              <input
                ref={inputRef}
                id="new-task"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What do you need to do?"
                maxLength={80}
                className="h-9 w-full rounded-control border border-line bg-void/50 px-3 text-xs text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/50 focus:ring-2 focus:ring-neon/20"
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5" role="group" aria-label="Priority">
                  {(Object.keys(priorityStyle) as Priority[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      aria-pressed={priority === level}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.5625rem] font-semibold capitalize transition ring-1 ring-inset',
                        priority === level
                          ? 'bg-white/10 text-ice ring-white/25'
                          : 'text-lavender-dim ring-transparent hover:text-ice',
                      )}
                    >
                      <span className={cn('size-1.5 rounded-full', priorityStyle[level].dot)} />
                      {level}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={!title.trim()}
                  className="h-7 rounded-full bg-gradient-to-r from-neon to-pink px-3 text-[0.625rem] font-semibold text-white transition hover:brightness-110 disabled:opacity-40"
                >
                  Add
                </button>
              </div>
            </motion.form>
          ) : null}
        </AnimatePresence>

        {todos.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <Sparkles className="size-5 text-magenta" />
            <p className="mt-2 text-xs font-medium text-ice">No tasks yet</p>
            <p className="mt-1 max-w-[16rem] text-[0.6875rem] text-lavender-dim">
              Add your first task and Orbit will keep the list for you.
            </p>
          </div>
        ) : (
          <ul className="flex-1 space-y-0.5">
            <AnimatePresence initial={false}>
              {todos.map((todo) => (
                <motion.li
                  key={todo.id}
                  layout={!reduceMotion}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -8, height: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="group flex items-center gap-2.5 rounded-[0.6rem] px-1 py-1.5 transition hover:bg-white/[0.04]"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={todo.done}
                    aria-label={`Mark "${todo.title}" as ${todo.done ? 'not done' : 'done'}`}
                    onClick={() => toggle(todo.id)}
                    className={cn(
                      'grid size-[1.15rem] shrink-0 place-items-center rounded-full border transition duration-200',
                      todo.done
                        ? 'border-cyan bg-cyan/20 text-cyan'
                        : 'border-white/20 text-transparent hover:border-magenta hover:text-magenta/60',
                    )}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </button>

                  <span
                    className={cn('size-1.5 shrink-0 rounded-full', priorityStyle[todo.priority].dot)}
                    title={priorityStyle[todo.priority].label}
                    aria-label={priorityStyle[todo.priority].label}
                  />

                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate text-[0.8125rem] transition',
                      todo.done ? 'text-lavender-dim line-through' : 'text-ice',
                    )}
                  >
                    {todo.title}
                  </span>

                  <button
                    type="button"
                    onClick={() => remove(todo.id)}
                    aria-label={`Delete "${todo.title}"`}
                    className="grid size-6 shrink-0 place-items-center rounded-full text-lavender-dim opacity-0 transition hover:bg-white/10 hover:text-pink focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        <div className="mt-3 rounded-[0.7rem] border border-line bg-white/[0.03] px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[0.6875rem] text-lavender">
              <Sparkles className="size-3 text-magenta" />
              {done === todos.length && todos.length > 0
                ? 'All done. Enjoy the win!'
                : `You're on track. ${percent}% complete.`}
            </p>
            <span className="text-[0.625rem] tabular-nums text-lavender-dim">
              {done}/{todos.length}
            </span>
          </div>
          <div
            className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Today's task completion"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon via-magenta to-pink transition-[width] duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
