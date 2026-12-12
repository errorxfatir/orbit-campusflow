import { cn } from '@/lib/utils'

/** Shimmer placeholder used while a request is in flight. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded-md bg-[linear-gradient(90deg,rgba(255,255,255,0.05),rgba(255,255,255,0.12),rgba(255,255,255,0.05))]',
        className,
      )}
    />
  )
}
