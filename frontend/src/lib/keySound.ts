import { readPrefs } from '@/lib/prefs'

/**
 * One note per page number, in a pentatonic scale, so any run of keys makes a
 * short melody instead of a clash. Key 0 is the lowest note, key 8 the highest.
 */
const NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99]

/** The four pages under the number keys get their own note, one octave up. */
const LETTERS: Record<string, number> = { t: 880.0, h: 987.77, p: 1046.5, s: 1174.66 }

let context: AudioContext | null = null
let unsupported = false

function audioContext(): AudioContext | null {
  if (unsupported) return null
  const Ctor =
    window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) {
    unsupported = true
    return null
  }
  if (!context) context = new Ctor()
  if (context.state === 'suspended') void context.resume()
  return context
}

/** Play the note that belongs to a number key. Silent when the switch is off. */
export function playKeyTone(key: string) {
  if (!readPrefs().navSound) return

  let frequency: number | undefined
  if (/^[0-9]$/.test(key)) frequency = NOTES[Number(key)]
  else frequency = LETTERS[key.toLowerCase()]
  if (!frequency) return

  const ctx = audioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const warm = ctx.createOscillator()
  const warmGain = ctx.createGain()

  osc.type = 'triangle'
  osc.frequency.value = frequency
  warm.type = 'sine'
  warm.frequency.value = frequency * 2

  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.16, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)

  warmGain.gain.setValueAtTime(0, now)
  warmGain.gain.linearRampToValueAtTime(0.035, now + 0.012)
  warmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)

  osc.connect(gain).connect(ctx.destination)
  warm.connect(warmGain).connect(ctx.destination)

  osc.start(now)
  warm.start(now)
  osc.stop(now + 0.9)
  warm.stop(now + 0.55)
}
