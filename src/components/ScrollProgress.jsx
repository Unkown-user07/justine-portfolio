import { useEffect, useRef } from 'react'

/** 2px reading progress bar fixed to the top edge of the viewport. */
export default function ScrollProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    let frame = 0
    let target = 0
    let current = 0
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const readTarget = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    }

    const paint = (value) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${value.toFixed(4)})`
    }

    const tick = () => {
      frame = 0
      if (reduceQuery.matches) {
        current = target
        paint(current)
        return
      }
      current += (target - current) * 0.2
      if (Math.abs(target - current) < 0.0005) current = target
      paint(current)
      if (current !== target) frame = window.requestAnimationFrame(tick)
    }

    const onScroll = () => {
      readTarget()
      if (reduceQuery.matches) {
        current = target
        paint(current)
        return
      }
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    readTarget()
    current = target
    paint(current)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px]">
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FBBF24] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
