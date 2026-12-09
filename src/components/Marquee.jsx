import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion'

/**
 * Seamless infinite marquee driven by a single transform (GPU-friendly, 60fps).
 * Speed eases to 0 on hover instead of snapping.
 */
export default function Marquee({
  children,
  speed = 40,
  reverse = false,
  axis = 'x',
  className = '',
  gapClass = 'gap-2',
  padClass = 'pr-2',
}) {
  const reduce = useReducedMotion()
  const copyRef = useRef(null)
  const [size, setSize] = useState(0)
  const offset = useMotionValue(0)
  const hovering = useRef(false)
  const velocity = useRef(speed)
  const ready = useRef(false)

  useEffect(() => {
    const measure = () => {
      const node = copyRef.current
      if (!node) return
      const next = axis === 'x' ? node.offsetWidth : node.offsetHeight
      if (next) {
        setSize(next)
        if (!ready.current) {
          ready.current = true
          offset.set(reverse ? -next : 0)
        }
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (copyRef.current) observer.observe(copyRef.current)
    return () => observer.disconnect()
  }, [axis, reverse, offset])

  useAnimationFrame((_, delta) => {
    if (reduce || !size) return
    const dt = Math.min(delta, 64) / 1000
    const target = hovering.current ? 0 : speed
    velocity.current += (target - velocity.current) * Math.min(1, dt * 8)
    let next = offset.get() + (reverse ? 1 : -1) * velocity.current * dt
    next = (((next % size) + size) % size) - size
    offset.set(next)
  })

  const isX = axis === 'x'
  const inner = (
    <>
      <div ref={copyRef} className={`flex shrink-0 ${isX ? 'flex-row' : 'flex-col'} ${gapClass} ${padClass}`}>
        {children}
      </div>
      <div aria-hidden className={`flex shrink-0 ${isX ? 'flex-row' : 'flex-col'} ${gapClass} ${padClass}`}>
        {children}
      </div>
    </>
  )

  return (
    <div
      className={`overflow-hidden ${className}`}
      onPointerEnter={() => {
        hovering.current = true
      }}
      onPointerLeave={() => {
        hovering.current = false
      }}
    >
      {reduce ? (
        <div className={`flex ${isX ? 'flex-row' : 'flex-col'} ${gapClass}`}>{children}</div>
      ) : (
        <motion.div
          className={`flex w-max ${isX ? 'flex-row' : 'flex-col'}`}
          style={isX ? { x: offset } : { y: offset, width: '100%' }}
        >
          {inner}
        </motion.div>
      )}
    </div>
  )
}
