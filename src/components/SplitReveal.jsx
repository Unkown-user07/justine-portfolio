import { useEffect, useRef, useState } from 'react'

/**
 * Masked line-by-line slide-up reveal for headlines. Each line sits inside an
 * overflow-hidden mask and lifts into place with transform + opacity only.
 * Respects prefers-reduced-motion.
 */
export default function SplitReveal({
  lines = [],
  as: Tag = 'span',
  className = '',
  lineClassName = '',
  delay = 0,
  threshold = 0.2,
  ...rest
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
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
      { threshold, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])

  const items = Array.isArray(lines) ? lines : [lines]

  return (
    <Tag ref={ref} className={`split-reveal ${visible ? 'is-visible' : ''} ${className}`.trim()} {...rest}>
      {items.map((line, index) => (
        <span key={index} className={`split-line block ${lineClassName}`.trim()}>
          <span
            className="split-line-inner block"
            style={{ transitionDelay: `${delay + index * 90}ms` }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  )
}
