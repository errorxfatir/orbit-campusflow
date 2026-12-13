import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { AlertTriangle, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

type Props = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  pending?: boolean
  tone?: 'danger' | 'primary'
  onConfirm: () => void
  onCancel: () => void
}

/** Accessible confirmation dialog: Escape closes, focus moves to the action. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pending = false,
  tone = 'primary',
  onConfirm,
  onCancel,
}: Props) {
  const reduceMotion = useReducedMotion()
  // Refs keep the effect from re-running (and restoring focus) on every render.
  const onCancelRef = useRef(onCancel)
  const pendingRef = useRef(pending)
  onCancelRef.current = onCancel
  pendingRef.current = pending

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pendingRef.current) onCancelRef.current()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center px-4">
      <div
        className="absolute inset-0 bg-void/80 backdrop-blur-sm"
        onClick={() => (pending ? null : onCancel())}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 10, scale: reduceMotion ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="glass-raised relative w-full max-w-sm rounded-panel p-5 shadow-card"
      >
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-control bg-amber/15 text-amber ring-1 ring-inset ring-amber/30">
            <AlertTriangle className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="confirm-title" className="text-[0.9375rem] font-semibold text-ice">
              {title}
            </h2>
            <p id="confirm-description" className="mt-1 text-xs leading-relaxed text-lavender">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            aria-label="Close dialog"
            className="grid size-7 shrink-0 place-items-center rounded-full text-lavender-dim transition hover:bg-carbon/10 hover:text-ice disabled:opacity-40"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" size="md" onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
          <Button
            autoFocus
            variant={tone === 'danger' ? 'soft' : 'primary'}
            size="md"
            onClick={onConfirm}
            disabled={pending}
            className={tone === 'danger' ? 'text-[#8c2a1e] ring-pink/30' : ''}
          >
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
            {pending ? 'Working…' : confirmLabel}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
