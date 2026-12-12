import { cn } from '@/lib/utils'

/** Small animated equaliser. Paused bars stay still at low height. */
export function Visualizer({
  isPlaying,
  bars = 5,
  className,
}: {
  isPlaying: boolean
  bars?: number
  className?: string
}) {
  return (
    <div className={cn('flex h-5 items-end gap-[3px]', className)} aria-hidden="true">
      {Array.from({ length: bars }).map((_, index) => (
        <span
          key={index}
          className={cn(
            'w-[3px] rounded-full bg-gradient-to-t from-neon to-pink',
            isPlaying && 'animate-eq',
          )}
          style={{
            height: `${[45, 78, 58, 100, 66, 84][index % 6]}%`,
            animationDelay: `${index * 110}ms`,
            animationDuration: `${620 + index * 90}ms`,
            animationPlayState: isPlaying ? 'running' : 'paused',
            opacity: isPlaying ? 1 : 0.55,
          }}
        />
      ))}
    </div>
  )
}
