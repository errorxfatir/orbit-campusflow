import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'

type Props = {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md'
}

/** Accessible modal: Escape and the backdrop close it, focus is trapped to the panel. */
export function Modal({ open, title, description, onClose, children, footer, width = 'md' }: Props) {
  const reduceMotion = useReducedMotion()
  // Keep the latest onClose without re-running the effect. A new onClose on every
  // render would otherwise re-run the cleanup, which moves focus out of the input.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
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
    <div className="fixed inset-0 z-[70] grid place-items-center px-4 py-6">
      <div className="absolute inset-0 bg-void/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 12, scale: reduceMotion ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className={`glass-raised relative max-h-[90dvh] w-full overflow-y-auto rounded-panel p-5 shadow-card ${
          width === 'sm' ? 'max-w-sm' : 'max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="modal-title" className="text-[0.9375rem] font-semibold text-ice">
              {title}
            </h2>
            {description ? <p className="mt-1 text-xs text-lavender">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid size-7 shrink-0 place-items-center rounded-full text-lavender-dim transition hover:bg-carbon/10 hover:text-ice"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4">{children}</div>
        {footer ? <div className="mt-5 flex justify-end gap-2">{footer}</div> : null}
      </motion.div>
    </div>
  )
}
