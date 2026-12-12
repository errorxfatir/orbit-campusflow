import { Heart, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import albumArt from '@/assets/images/album-art.webp'
import { formatTime, usePlayer } from '@/components/music/PlayerProvider'
import { Visualizer } from '@/components/music/Visualizer'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

/** Compact player for phones, placed right below the hero. */
export function MusicCard() {
  const player = usePlayer()
  const progress = player.elapsed / player.track.lengthSeconds

  return (
    <Card className="p-3.5 lg:hidden">
      <div className="flex items-center gap-3">
        <img
          src={albumArt}
          alt={`Album art for ${player.track.title}`}
          className="size-12 shrink-0 rounded-[0.7rem] object-cover ring-1 ring-white/15"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.8125rem] font-semibold text-ice">{player.track.title}</p>
          <p className="truncate text-xs text-lavender-dim">{player.track.artist}</p>
        </div>

        <Visualizer isPlaying={player.isPlaying} bars={4} className="h-5" />

        <button
          type="button"
          onClick={player.toggleLike}
          aria-label={player.liked ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={player.liked}
          className={cn(
            'grid size-9 place-items-center rounded-full transition active:scale-95',
            player.liked ? 'text-pink' : 'text-lavender-dim',
          )}
        >
          <Heart className={cn('size-[18px]', player.liked && 'fill-current')} />
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={player.previous}
          aria-label="Previous track"
          className="grid size-9 place-items-center rounded-full text-lavender active:scale-95"
        >
          <SkipBack className="size-[18px]" />
        </button>
        <button
          type="button"
          onClick={player.toggle}
          aria-label={player.isPlaying ? 'Pause' : 'Play'}
          className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-neon via-magenta to-pink text-white shadow-glow-pink active:scale-95"
        >
          {player.isPlaying ? (
            <Pause className="size-4" fill="currentColor" />
          ) : (
            <Play className="size-4 translate-x-[1px]" fill="currentColor" />
          )}
        </button>
        <button
          type="button"
          onClick={player.next}
          aria-label="Next track"
          className="grid size-9 place-items-center rounded-full text-lavender active:scale-95"
        >
          <SkipForward className="size-[18px]" />
        </button>

        <div className="ml-1 flex min-w-0 flex-1 items-center gap-2">
          <span className="text-[0.625rem] tabular-nums text-lavender-dim">
            {formatTime(player.elapsed)}
          </span>
          <label className="sr-only" htmlFor="mobile-player-progress">
            Track progress
          </label>
          <input
            id="mobile-player-progress"
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(event) => player.seek(Number(event.target.value) / 1000)}
            className="h-1 w-full min-w-0 cursor-pointer accent-magenta"
          />
          <span className="text-[0.625rem] tabular-nums text-lavender-dim">
            {formatTime(player.track.lengthSeconds)}
          </span>
        </div>
      </div>
    </Card>
  )
}
