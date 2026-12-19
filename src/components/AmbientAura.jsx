import { useEffect, useRef } from 'react'

/**
 * Soft ambient radial aura that drifts slowly and eases toward the pointer.
 * Purely decorative; sits behind sibling content and stops under reduced motion.
 */
export default function AmbientAura({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let raf = 0
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0

    const onMove = (event) => {
      targetX = (event.clientX / (window.innerWidth || 1) - 0.5) * 2
      targetY = (event.clientY / (window.innerHeight || 1) - 0.5) * 2
    }

    const tick = (now) => {
      raf = window.requestAnimationFrame(tick)
      x += (targetX - x) * 0.04
      y += (targetY - y) * 0.04
      const driftX = Math.sin(now * 0.00024) * 22
      const driftY = Math.cos(now * 0.00019) * 16
      const px = x * 46 + driftX
      const py = y * 32 + driftY
      node.style.transform = `translate3d(calc(-50% + ${px.toFixed(2)}px), calc(-50% + ${py.toFixed(2)}px), 0)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[min(88vw,700px)] w-[min(88vw,700px)] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.26),rgba(251,191,36,0.10)_40%,transparent_68%)] blur-3xl will-change-transform ${className}`.trim()}
      style={{ transform: 'translate3d(-50%, -50%, 0)' }}
    />
  )
}
