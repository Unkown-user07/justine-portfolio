import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'justine-ambient-sound'

const listeners = new Set()
let ctx = null
let master = null
let enabled = readEnabled()

function readEnabled() {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function ensureContext() {
  if (typeof window === 'undefined') return null
  if (ctx && ctx.state === 'closed') {
    ctx = null
    master = null
  }
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  try {
    ctx = new Ctx()
    master = ctx.createGain()
    master.gain.value = 0.16
    master.connect(ctx.destination)
  } catch {
    ctx = null
    master = null
    return null
  }
  // Autoplay policies can keep the context suspended until a user gesture.
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone({ freq, to, dur = 0.06, type = 'sine', gain = 0.05, delay = 0 }) {
  const audio = ensureContext()
  if (!audio || !master) return
  const start = audio.currentTime + delay
  const osc = audio.createOscillator()
  const env = audio.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + dur)

  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(gain, start + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur)

  osc.connect(env)
  env.connect(master)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

/** Subtle opt-in UI sounds. Silent until the visitor enables ambient sound. */
export function playUi(kind) {
  if (!enabled) return
  try {
    switch (kind) {
      case 'hover':
        tone({ freq: 880, to: 760, dur: 0.028, type: 'triangle', gain: 0.026 })
        break
      case 'click':
        tone({ freq: 620, to: 420, dur: 0.05, type: 'square', gain: 0.022 })
        break
      case 'open':
        tone({ freq: 523.25, dur: 0.1, type: 'triangle', gain: 0.04 })
        tone({ freq: 783.99, dur: 0.18, type: 'sine', gain: 0.035, delay: 0.07 })
        break
      case 'theme':
        tone({ freq: 659.25, dur: 0.08, type: 'triangle', gain: 0.04 })
        tone({ freq: 987.77, dur: 0.15, type: 'sine', gain: 0.032, delay: 0.06 })
        break
      case 'toggleOn':
        tone({ freq: 587.33, dur: 0.08, type: 'triangle', gain: 0.045 })
        tone({ freq: 880, dur: 0.16, type: 'triangle', gain: 0.04, delay: 0.07 })
        break
      case 'toggleOff':
        tone({ freq: 440, to: 320, dur: 0.08, type: 'sine', gain: 0.04 })
        break
      default:
        tone({ freq: 660, dur: 0.04, gain: 0.03 })
    }
  } catch {
    // Never let an audio failure surface as a console error.
  }
}

export function useUiAudio() {
  const on = useSyncExternalStore(subscribe, () => enabled, () => false)

  const toggle = () => {
    const next = !enabled
    if (next) {
      enabled = true
      try {
        window.localStorage.setItem(STORAGE_KEY, '1')
      } catch {
        // Storage can be blocked; the toggle still works for this visit.
      }
      ensureContext()
      playUi('toggleOn')
    } else {
      playUi('toggleOff')
      enabled = false
      try {
        window.localStorage.setItem(STORAGE_KEY, '0')
      } catch {
        // Ignore storage errors.
      }
    }
    emit()
  }

  return { enabled: on, toggle, play: playUi }
}
