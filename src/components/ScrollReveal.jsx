import { useEffect, useRef, useState } from 'react'

/**
 * Lightweight scroll-triggered reveal. Fades and slides children up once via
 * IntersectionObserver (triggerOnce) using transform + opacity only.
 * Respects prefers-reduced-motion and falls back to visible without IO.
 */
export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  threshold = 0.08,
  rootMargin = '0px 0px -8% 0px',
  as: Tag = 'div',
  style,
  ...rest
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return undefined
    }
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, threshold])

  return (
    <Tag
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ ...style, ...(delay ? { transitionDelay: `${delay}ms` } : null) }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
