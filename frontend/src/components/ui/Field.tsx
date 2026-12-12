import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  /** Optional control inside the input, e.g. a show-password button. */
  rightSlot?: ReactNode
}

export function Field({ id, label, error, hint, rightSlot, className, ...props }: FieldProps) {
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-lavender">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={cn(
            'h-11 w-full rounded-control border border-line bg-void/60 px-3.5 text-sm text-ice outline-none transition placeholder:text-lavender-dim focus:border-neon/60 focus:ring-2 focus:ring-neon/20',
            error && 'border-pink/50 focus:border-pink/60 focus:ring-pink/20',
            rightSlot ? 'pr-11' : '',
            className,
          )}
          {...props}
        />
        {rightSlot ? (
          <div className="absolute inset-y-0 right-1 flex items-center">{rightSlot}</div>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.6875rem] text-lavender-dim">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[0.6875rem] text-[#ffb4c7]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
