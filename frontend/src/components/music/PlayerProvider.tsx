import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { tracks as seedTracks } from '@/data/dashboard'
import { readPrefs } from '@/lib/prefs'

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

type Engine = { ctx: AudioContext; master: GainNode; sources: OscillatorNode[] }

/** Three soft chords, one per track. No files, so play works offline. */
const CHORDS = [
  [164.81, 196.0, 246.94],
  [146.83, 185.0, 220.0],
  [130.81, 164.81, 196.0],
]

/**
 * Shared playback for the desktop bar and the mobile card. Sound comes from the
 * Web Audio API (a slow ambient chord pad), so there are no audio assets to load.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(42)
  const [volume, setVolumeState] = useState(() => readPrefs().volume)
  const [liked, setLiked] = useState(false)
  const engine = useRef<Engine | null>(null)

  const track = seedTracks[trackIndex]

  const stopEngine = useCallback(() => {
    const current = engine.current
    if (!current) return
    for (const source of current.sources) {
      try {
        source.stop()
      } catch {
        // Already stopped: nothing to do.
      }
    }
    void current.ctx.close().catch(() => undefined)
    engine.current = null
  }, [])

  const startEngine = useCallback((index: number, level: number) => {
    type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext
    if (!Ctor) return

    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = Math.max(0.0001, level * 0.12)
    master.connect(ctx.destination)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1100
    filter.connect(master)

    const chord = CHORDS[index % CHORDS.length]
    const sources: OscillatorNode[] = chord.map((frequency, position) => {
      const osc = ctx.createOscillator()
      osc.type = position === 0 ? 'triangle' : 'sine'
      osc.frequency.value = frequency
      const gain = ctx.createGain()
      gain.gain.value = 0.16
      osc.connect(gain)
      gain.connect(filter)
      osc.start()
      return osc
    })

    // Slow tremolo so the pad does not sound like a flat test tone.
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.08
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.02
    lfo.connect(lfoGain)
    lfoGain.connect(master.gain)
    lfo.start()
    sources.push(lfo)

    engine.current = { ctx, master, sources }
  }, [])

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

  useEffect(() => {
    if (isPlaying) startEngine(trackIndex, volume)
    return () => stopEngine()
    // Volume changes must not restart the chord; the next effect handles them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, trackIndex])

  useEffect(() => {
    if (engine.current) engine.current.master.gain.value = Math.max(0.0001, volume * 0.12)
  }, [volume])

  useEffect(() => () => stopEngine(), [stopEngine])

  const setVolume = useCallback((value: number) => {
    setVolumeState(Math.min(1, Math.max(0, value)))
  }, [])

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
    [trackIndex, track, isPlaying, elapsed, volume, liked, next, previous, setVolume],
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
