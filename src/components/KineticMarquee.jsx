import { useEffect, useRef } from 'react'

const ITEMS = ['FULL-STACK ENGINEERING', 'SOLAR & EIM SYSTEMS', 'UI/UX CRAFT', 'LIVE DEPLOYMENTS']

/**
 * Infinite horizontal divider band. Base drift is steady; scroll velocity
 * speeds it up and reverses the direction when the user scrolls up.
 */
export default function KineticMarquee({ className = '' }) {
  const trackRef = useRef(null)
  const copyRef = useRef(null)
  const offsetRef = useRef(0)
  const sizeRef = useRef(0)

  useEffect(() => {
    const track = trackRef.current
    const copy = copyRef.current
    if (!track || !copy) return undefined

    const measure = () => {
      sizeRef.current = copy.offsetWidth || 0
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(copy)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let lastTime = 0
    let lastY = window.scrollY || 0
    let dir = 1
    let smoothDir = 1

    const tick = (now) => {
      raf = window.requestAnimationFrame(tick)
      if (reduce.matches) return
      if (!lastTime) {
        lastTime = now
        return
      }
      const dt = Math.min(0.064, (now - lastTime) / 1000)
      lastTime = now

      const size = sizeRef.current
      if (!size) return

      const y = window.scrollY || 0
      const dy = y - lastY
      lastY = y
      if (dy < -0.4) dir = -1
      else if (dy > 0.4) dir = 1
      smoothDir += (dir - smoothDir) * Math.min(1, dt * 6)

      const boost = Math.min(260, Math.abs(dy) * 22)
      const speed = smoothDir * (38 + boost)
      let next = offsetRef.current - speed * dt
      next = ((next % size) + size) % size
      offsetRef.current = next
      track.style.transform = `translate3d(${(-next).toFixed(2)}px, 0, 0)`
    }

    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  const strip = (
    <>
      {ITEMS.map((item) => (
        <span key={item} className="inline-flex shrink-0 items-center gap-5 pr-5 md:gap-7 md:pr-7">
          <span className="text-2xl font-black uppercase tracking-[-0.03em] text-ink/85 md:text-4xl">
            {item}
          </span>
          <span className="text-xl text-accent md:text-2xl">&bull;</span>
        </span>
      ))}
    </>
  )

  return (
    <div
      aria-hidden
      className={`pointer-events-none relative overflow-hidden border-y border-line bg-canvas/60 py-4 sm:py-5 ${className}`.trim()}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div ref={copyRef} className="flex shrink-0 items-center">
          {strip}
        </div>
        <div className="flex shrink-0 items-center">{strip}</div>
      </div>
    </div>
  )
}
