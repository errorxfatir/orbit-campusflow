import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'success' | 'error' | 'info'

type Toast = { id: number; message: string; tone: Tone }

type ToastApi = { show: (message: string, tone?: Tone) => void }

const ToastContext = createContext<ToastApi | null>(null)

const tones: Record<Tone, { icon: typeof Info; ring: string }> = {
  success: { icon: CheckCircle2, ring: 'ring-cyan/30 text-cyan' },
  error: { icon: XCircle, ring: 'ring-pink/30 text-pink' },
  info: { icon: Info, ring: 'ring-neon/30 text-[#94401f]' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const counter = useRef(0)

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (message: string, tone: Tone = 'success') => {
      const id = ++counter.current
      setToasts((current) => [...current.slice(-2), { id, message, tone }])
      window.setTimeout(() => remove(id), 4500)
    },
    [remove],
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-[60] flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-28 lg:right-6 lg:items-end"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onClose={() => remove(toast.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const reduceMotion = useReducedMotion()
  const { icon: Icon, ring } = tones[toast.tone]

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 12, scale: reduceMotion ? 1 : 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'glass-raised pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-card px-3.5 py-3 shadow-card ring-1',
        ring,
      )}
      role="status"
    >
      <Icon className="mt-px size-4 shrink-0" />
      <p className="flex-1 text-[0.8125rem] leading-snug text-ice">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
        className="grid size-5 shrink-0 place-items-center rounded-full text-lavender-dim transition hover:bg-carbon/10 hover:text-ice"
      >
        <X className="size-3.5" />
      </button>
    </motion.div>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
