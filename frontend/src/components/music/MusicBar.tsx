import { Heart, Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import albumArt from '@/assets/images/album-art.webp'
import { formatTime, usePlayer } from '@/components/music/PlayerProvider'
import { Visualizer } from '@/components/music/Visualizer'
import { cn } from '@/lib/utils'

/** Persistent desktop player. Shared state with the mobile card. */
export function MusicBar() {
  const player = usePlayer()
  const progress = player.elapsed / player.track.lengthSeconds
  const VolumeIcon = player.volume === 0 ? VolumeX : player.volume < 0.5 ? Volume1 : Volume2

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden px-6 pb-4 lg:block lg:pl-[288px] xl:pr-10">
      <div className="glass-raised pointer-events-auto mx-auto flex max-w-[1440px] items-center gap-4 rounded-panel px-4 py-3 shadow-card">
        <Visualizer isPlaying={player.isPlaying} className="h-8 w-6 shrink-0" />

        <div className="flex min-w-0 items-center gap-3">
          <img
            src={albumArt}
            alt={`Album art for ${player.track.title}`}
            className="size-11 rounded-[0.6rem] object-cover ring-1 ring-white/15"
          />
          <div className="min-w-0">
            <p className="truncate text-[0.8125rem] font-semibold text-ice">{player.track.title}</p>
            <p className="truncate text-[0.6875rem] text-lavender-dim">{player.track.artist}</p>
          </div>
        </div>

        <div className="ml-2 flex shrink-0 items-center gap-1">
          <IconButton label="Previous track" onClick={player.previous}>
            <SkipBack className="size-4" />
          </IconButton>
          <button
            type="button"
            onClick={player.toggle}
            aria-label={player.isPlaying ? 'Pause' : 'Play'}
            className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-neon via-magenta to-pink text-white shadow-glow-pink transition hover:brightness-110 active:scale-95"
          >
            {player.isPlaying ? (
              <Pause className="size-4" fill="currentColor" />
            ) : (
              <Play className="size-4 translate-x-[1px]" fill="currentColor" />
            )}
          </button>
          <IconButton label="Next track" onClick={player.next}>
            <SkipForward className="size-4" />
          </IconButton>
        </div>

        <div className="ml-1 flex min-w-0 flex-1 items-center gap-2.5">
          <span className="w-9 shrink-0 text-right text-[0.625rem] tabular-nums text-lavender-dim">
            {formatTime(player.elapsed)}
          </span>
          <label className="sr-only" htmlFor="player-progress">
            Track progress
          </label>
          <input
            id="player-progress"
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(event) => player.seek(Number(event.target.value) / 1000)}
            className="h-1 w-full cursor-pointer accent-magenta"
          />
          <span className="w-9 shrink-0 text-[0.625rem] tabular-nums text-lavender-dim">
            {formatTime(player.track.lengthSeconds)}
          </span>
        </div>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <VolumeIcon className="size-4 text-lavender-dim" aria-hidden="true" />
          <label className="sr-only" htmlFor="player-volume">
            Volume
          </label>
          <input
            id="player-volume"
            type="range"
            min={0}
            max={100}
            value={Math.round(player.volume * 100)}
            onChange={(event) => player.setVolume(Number(event.target.value) / 100)}
            className="h-1 w-20 cursor-pointer accent-magenta"
          />
        </div>

        <button
          type="button"
          onClick={player.toggleLike}
          aria-label={player.liked ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={player.liked}
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-full transition hover:bg-white/[0.07]',
            player.liked ? 'text-pink' : 'text-lavender-dim hover:text-ice',
          )}
        >
          <Heart className={cn('size-4', player.liked && 'fill-current')} />
        </button>
      </div>
    </div>
  )
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-8 place-items-center rounded-full text-lavender transition hover:bg-white/[0.07] hover:text-ice active:scale-95"
    >
      {children}
    </button>
  )
}
