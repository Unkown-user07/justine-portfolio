import { useEffect, useRef, useState } from 'react'
import useBodyLock from '../hooks/useBodyLock.js'

const SESSION_KEY = 'justine-preloader-seen'
const BOOT_LINES = [
  'Initializing runtime...',
  'Calibrating solar telemetry...',
  'Mounting live deployments...',
  'Ready',
]
const RUN_MS = 1250
const EXIT_MS = 460

/**
 * Full-screen branded studio preloader. Runs once per browser session, shows a
 * live counter, amber loading bar and rotating boot lines, then exits with a
 * curtain slide-up + fade. Reduced-motion users get an instant fade.
 */
export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [exiting, setExiting] = useState(false)
  const doneRef = useRef(false)

  useBodyLock(true)

  useEffect(() => {
    let raf = 0
    let exitTimer = 0
    let startTimer = 0
    doneRef.current = false

    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // Storage can be blocked; the preloader simply plays again next visit.
      }
      onComplete?.()
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce) {
      setProgress(100)
      setLineIndex(BOOT_LINES.length - 1)
      raf = window.requestAnimationFrame(() => {
        setExiting(true)
        exitTimer = window.setTimeout(finish, 160)
      })
      return () => {
        window.cancelAnimationFrame(raf)
        window.clearTimeout(exitTimer)
        window.clearTimeout(startTimer)
      }
    }

    const start = performance.now()

    const tick = (now) => {
      const elapsed = now - start
      const ratio = Math.min(1, elapsed / RUN_MS)
      const next = Math.round(ratio * 100)
      setProgress(next)
      const stage =
        ratio < 0.28 ? 0 : ratio < 0.55 ? 1 : ratio < 0.86 ? 2 : 3
      setLineIndex(stage)

      if (ratio < 1) {
        raf = window.requestAnimationFrame(tick)
        return
      }
      setExiting(true)
      exitTimer = window.setTimeout(finish, EXIT_MS)
    }

    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(exitTimer)
      window.clearTimeout(startTimer)
    }
  }, [onComplete])

  const pct = Math.round(progress)

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-canvas px-6 text-ink ${
        exiting ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}
      style={{
        transition: `transform ${EXIT_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${EXIT_MS}ms ease`,
        willChange: 'transform, opacity',
      }}
    >
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-accent font-mono text-2xl font-black text-white shadow-[0_18px_40px_-14px_rgba(249,115,22,0.9)]">
          JA
        </span>
        <span className="leading-none">
          <span className="block text-2xl font-extrabold tracking-[-0.03em] text-ink">Justine.dev</span>
          <span className="mt-1.5 block font-mono text-sm uppercase tracking-[0.16em] text-muted">
            Full-stack · solar
          </span>
        </span>
      </div>

      <div className="w-full max-w-[320px]">
        <p className="min-h-[1.5em] text-center font-mono text-sm uppercase tracking-[0.12em] text-muted">
          {BOOT_LINES[lineIndex]}
        </p>
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full origin-left rounded-full bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FBBF24]"
            style={{
              transform: `scaleX(${(progress / 100).toFixed(4)})`,
              transition: 'transform 90ms linear',
              willChange: 'transform',
            }}
          />
        </div>
        <p className="mt-3 text-center font-mono text-2xl font-black tabular-nums tracking-[-0.02em] text-ink">
          {pct}
          <span className="text-base font-semibold text-muted">%</span>
        </p>
      </div>
    </div>
  )
}
