import { cn } from '@/lib/utils'

/** Shimmer placeholder used while a request is in flight. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded bg-[linear-gradient(90deg,rgba(22,21,15,0.05),rgba(22,21,15,0.1),rgba(22,21,15,0.05))]',
        className,
      )}
    />
  )
}
