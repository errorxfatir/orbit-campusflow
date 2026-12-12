import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { tracks as seedTracks } from '@/data/dashboard'

type PlayerState = {
  tracks: typeof seedTracks
  trackIndex: number
  track: (typeof seedTracks)[number]
  isPlaying: boolean
  elapsed: number
  volume: number
  liked: boolean
  toggle: () => void
  next: () => void
  previous: () => void
  seek: (fraction: number) => void
  setVolume: (value: number) => void
  toggleLike: () => void
  selectTrack: (index: number) => void
}

const PlayerContext = createContext<PlayerState | null>(null)

/**
 * Shared playback state for the desktop bar and the mobile card, so the two
 * layouts never disagree. Playback is simulated: no audio file is streamed in
 * Phase 1, but every control changes real state and the timer advances.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(42)
  const [volume, setVolume] = useState(0.65)
  const [liked, setLiked] = useState(false)

  const track = seedTracks[trackIndex]

  const next = useCallback(() => {
    setTrackIndex((index) => (index + 1) % seedTracks.length)
    setElapsed(0)
  }, [])

  const previous = useCallback(() => {
    setTrackIndex((index) => (index - 1 + seedTracks.length) % seedTracks.length)
    setElapsed(0)
  }, [])

  useEffect(() => {
    if (!isPlaying) return
    const id = window.setInterval(() => {
      setElapsed((value) => {
        if (value + 1 >= track.lengthSeconds) {
          next()
          return 0
        }
        return value + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [isPlaying, track.lengthSeconds, next])

  const value = useMemo<PlayerState>(
    () => ({
      tracks: seedTracks,
      trackIndex,
      track,
      isPlaying,
      elapsed,
      volume,
      liked,
      toggle: () => setIsPlaying((playing) => !playing),
      next,
      previous,
      seek: (fraction) => setElapsed(Math.round(track.lengthSeconds * fraction)),
      setVolume,
      toggleLike: () => setLiked((value) => !value),
      selectTrack: (index) => {
        setTrackIndex(index)
        setElapsed(0)
        setIsPlaying(true)
      },
    }),
    [trackIndex, track, isPlaying, elapsed, volume, liked, next, previous],
  )

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

export function usePlayer() {
  const context = useContext(PlayerContext)
  if (!context) throw new Error('usePlayer must be used inside PlayerProvider')
  return context
}

export function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
