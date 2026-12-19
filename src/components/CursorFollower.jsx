import { useEffect, useRef, useState } from 'react'

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], input, select, textarea, label, summary, [data-cursor]'

function resolveCursor(target) {
  if (!(target instanceof Element)) return { label: '', active: false }

  const labelled = target.closest('[data-cursor]')
  if (labelled) {
    const label = labelled.getAttribute('data-cursor') || ''
    return { label, active: true }
  }
  if (target.closest('a[target="_blank"]')) return { label: 'OPEN \u2197', active: true }
  if (target.closest('a[href^="mailto:"], a[href^="tel:"]')) return { label: 'COPY', active: true }
  if (target.closest(INTERACTIVE_SELECTOR)) return { label: '', active: true }
  return { label: '', active: false }
}

/**
 * Minimal desktop cursor: a lerped ring + dot that morphs into a label pill
 * over context elements. Disabled on touch devices and with reduced motion.
 */
export default function CursorFollower() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [cursor, setCursor] = useState({ label: '', active: false })

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reduceMotion.matches) return undefined

    setEnabled(true)
    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    let raf = 0
    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let ringX = targetX
    let ringY = targetY
    let dotX = targetX
    let dotY = targetY
    let lastKey = ''
    let shown = false

    const onMove = (event) => {
      targetX = event.clientX
      targetY = event.clientY
      if (!shown) {
        shown = true
        setVisible(true)
      }
      const next = resolveCursor(event.target)
      const key = `${next.label}|${next.active}`
      if (key !== lastKey) {
        lastKey = key
        setCursor(next)
      }
    }

    const onLeave = () => {
      shown = false
      setVisible(false)
    }

    const tick = () => {
      raf = window.requestAnimationFrame(tick)
      ringX += (targetX - ringX) * 0.16
      ringY += (targetY - ringY) * 0.16
      dotX += (targetX - dotX) * 0.42
      dotY += (targetY - dotY) * 0.42
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0)`
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave, { passive: true })
    raf = window.requestAnimationFrame(tick)

    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.cancelAnimationFrame(raf)
    }
  }, [])

  if (!enabled) return null

  const { label, active } = cursor
  const hasLabel = Boolean(label)

  return (
    <div aria-hidden className="cursor-follower pointer-events-none">
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 z-[120] will-change-transform"
        style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.18s ease' }}
      >
        <div
          className={`relative flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] font-bold uppercase leading-none tracking-[0.12em] transition-[width,height,background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasLabel
              ? 'h-9 min-w-[74px] border border-transparent bg-accent px-4 text-white shadow-[0_10px_24px_-10px_rgba(249,115,22,0.9)]'
              : active
                ? 'h-10 w-10 border border-accent bg-accent/10'
                : 'h-7 w-7 border border-ink/45 bg-transparent'
          }`}
        >
          <span
            className={`whitespace-nowrap transition-opacity duration-200 ${
              hasLabel ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {label || '\u00A0'}
          </span>
        </div>
      </div>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[121] will-change-transform"
        style={{
          opacity: visible && !hasLabel ? 1 : 0,
          transition: 'opacity 0.18s ease',
        }}
      >
        <span className="block h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
      </div>
    </div>
  )
}
