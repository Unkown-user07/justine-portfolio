import { useCallback, useRef, useState } from 'react'

const MUTE_KEY = 'arcade.muted'

function readMuted() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Small Web Audio synth: no files, no dependencies. Every sound is generated
 * on demand from oscillators so the arcade stays a single deployable bundle.
 * play(kind, { pitch }) shifts every tone by a multiplier for fever streaks.
 */
export default function useArcadeAudio() {
  const ctxRef = useRef(null)
  const masterRef = useRef(null)
  const [muted, setMuted] = useState(readMuted)

  const ensure = useCallback(() => {
    if (typeof window === 'undefined') return null
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null

    if (!ctxRef.current) {
      const ctx = new Ctx()
      const master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
      ctxRef.current = ctx
      masterRef.current = master
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume().catch(() => {})
    return ctxRef.current
  }, [])

  const tone = useCallback(
    ({ freq, to, dur = 0.08, type = 'sine', gain = 0.06, delay = 0 }) => {
      const ctx = ensure()
      if (!ctx || !masterRef.current) return
      const start = ctx.currentTime + delay
      const osc = ctx.createOscillator()
      const envelope = ctx.createGain()

      osc.type = type
      osc.frequency.setValueAtTime(freq, start)
      if (to) osc.frequency.exponentialRampToValueAtTime(to, start + dur)

      envelope.gain.setValueAtTime(0.0001, start)
      envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012)
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + dur)

      osc.connect(envelope)
      envelope.connect(masterRef.current)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    },
    [ensure],
  )

  const play = useCallback(
    (kind, options) => {
      if (muted) return
      const pitch = Math.max(0.5, Math.min(2, Number(options?.pitch) || 1))
      const t = (config) =>
        tone({
          ...config,
          freq: config.freq * pitch,
          ...(config.to ? { to: config.to * pitch } : {}),
        })

      switch (kind) {
        case 'click':
          t({ freq: 520, to: 380, dur: 0.045, type: 'square', gain: 0.025 })
          break
        case 'chime':
          t({ freq: 523.25, dur: 0.14, type: 'triangle', gain: 0.055 })
          t({ freq: 659.25, dur: 0.16, type: 'triangle', gain: 0.05, delay: 0.08 })
          t({ freq: 783.99, dur: 0.24, type: 'triangle', gain: 0.045, delay: 0.16 })
          break
        case 'ding':
          t({ freq: 1046.5, dur: 0.09, type: 'triangle', gain: 0.05 })
          t({ freq: 1568, dur: 0.2, type: 'sine', gain: 0.04, delay: 0.055 })
          break
        case 'buzz':
          t({ freq: 110, to: 70, dur: 0.24, type: 'sawtooth', gain: 0.06 })
          t({ freq: 55, to: 42, dur: 0.26, type: 'square', gain: 0.04, delay: 0.02 })
          break
        case 'pop':
          t({ freq: 760, to: 280, dur: 0.09, type: 'sine', gain: 0.05 })
          break
        case 'start':
          t({ freq: 392, dur: 0.12, type: 'triangle', gain: 0.05 })
          t({ freq: 587.33, dur: 0.14, type: 'triangle', gain: 0.05, delay: 0.1 })
          t({ freq: 880, dur: 0.26, type: 'triangle', gain: 0.045, delay: 0.2 })
          break
        case 'win':
          t({ freq: 783.99, dur: 0.15, type: 'triangle', gain: 0.05 })
          t({ freq: 987.77, dur: 0.16, type: 'triangle', gain: 0.05, delay: 0.11 })
          t({ freq: 1174.66, dur: 0.3, type: 'triangle', gain: 0.045, delay: 0.22 })
          break
        case 'error':
          t({ freq: 240, to: 180, dur: 0.12, type: 'square', gain: 0.035 })
          break
        default:
          t({ freq: 440, dur: 0.05, gain: 0.03 })
      }
    },
    [muted, tone],
  )

  const toggleMuted = useCallback(() => {
    setMuted((current) => {
      const next = !current
      try {
        window.localStorage.setItem(MUTE_KEY, next ? '1' : '0')
      } catch {
        /* storage can be unavailable in private modes */
      }
      if (!next) {
        ensure()
        tone({ freq: 660, dur: 0.07, type: 'triangle', gain: 0.04 })
      }
      return next
    })
  }, [ensure, tone])

  return { play, muted, toggleMuted }
}
