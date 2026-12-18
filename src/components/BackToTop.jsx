import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'

const RADIUS = 17
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Floating back-to-top button with a live SVG scroll-completion ring. */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const ringRef = useRef(null)

  useEffect(() => {
    let frame = 0
    let shown = false

    const update = () => {
      frame = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const y = window.scrollY || doc.scrollTop || 0
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress))
      }
      const next = y > 400
      if (next !== shown) {
        shown = next
        setVisible(next)
      }
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      disabled={!visible}
      aria-label="Back to top"
      title="Back to top"
      className={`fixed bottom-4 right-[4.9rem] z-[44] grid h-11 w-11 place-items-center rounded-full border border-line bg-white/90 text-ink shadow-[0_14px_34px_-16px_rgba(15,23,42,0.55)] backdrop-blur transition-[opacity,transform] duration-300 sm:bottom-6 sm:right-[9.75rem] ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2.5" />
        <circle
          ref={ringRef}
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          className="text-accent"
        />
      </svg>
      <ArrowUp className="relative h-4 w-4 text-accent" strokeWidth={2.4} />
    </button>
  )
}
