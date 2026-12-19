import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, ChevronDown, GraduationCap, Zap } from 'lucide-react'
import { TIMELINE } from '../data/content.js'
import ScrollReveal from './ScrollReveal.jsx'
import NextSectionCue from './NextSectionCue.jsx'
import SplitReveal from './SplitReveal.jsx'

const ICONS = { work: Zap, education: GraduationCap, certification: BadgeCheck }

export default function ExperienceTimeline() {
  const [open, setOpen] = useState('technician')
  const reduce = useReducedMotion()
  const trackRef = useRef(null)
  const fillRef = useRef(null)

  // Progressive scroll-drawn timeline line: scaleY only, rAF + passive scroll.
  useEffect(() => {
    if (reduce) {
      if (fillRef.current) fillRef.current.style.transform = 'scaleY(1)'
      return undefined
    }
    let frame = 0
    const update = () => {
      frame = 0
      const node = trackRef.current
      if (!node || !fillRef.current) return
      const rect = node.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const progress = Math.min(1, Math.max(0, (vh * 0.82 - rect.top) / (rect.height + vh * 0.32)))
      fillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onScroll) : null
    observer?.observe(trackRef.current)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      observer?.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduce])

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-24"
    >
      <div className="mb-4">
        <p className="eyebrow text-sm">Experience &amp; credentials</p>
        <SplitReveal
          as="h2"
          id="experience-title"
          lines={['Field work meets coursework']}
          className="mt-2 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl"
        />
        <p className="mt-3 max-w-[640px] text-base leading-relaxed text-muted">
          The same discipline runs through both lanes: plan it, wire it, test it, document it. Expand each entry for the
          actual duties.
        </p>
      </div>

      <div ref={trackRef} className="relative ml-2.5 border-l border-line pl-5 sm:ml-3 sm:pl-7">
        <div
          ref={fillRef}
          aria-hidden
          className="pointer-events-none absolute -left-[1px] top-0 h-full w-[2px] origin-top rounded-full bg-gradient-to-b from-accent via-amber-400 to-amber-300 will-change-transform"
          style={{ transform: 'scaleY(0)' }}
        />
        {TIMELINE.map((item, index) => {
          const Icon = ICONS[item.kind]
          const expanded = open === item.id
          return (
            <ScrollReveal
              key={item.id}
              delay={Math.min(index, 4) * 70}
              className="relative pb-3 last:pb-0"
            >
              <div className="relative">
              <span
                aria-hidden
                className={`absolute -left-[33px] top-4 grid h-4 w-4 place-items-center rounded-full border-2 border-canvas sm:-left-[41px] ${
                  expanded ? 'bg-accent' : 'bg-line-strong'
                }`}
              />
              <div className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : item.id)}
                  aria-expanded={expanded}
                  aria-controls={`timeline-${item.id}`}
                  className="flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-[#FCFAF6] sm:p-6"
                >
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[9px] ${
                      expanded ? 'bg-accent text-white' : 'bg-accent-soft text-accent'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono text-sm font-semibold uppercase tracking-[0.1em] text-accent">
                        {item.period}
                      </span>
                      <span className="rounded-full border border-line bg-[#FAF7F1] px-1.5 py-0.5 font-mono text-sm uppercase tracking-[0.06em] text-muted/85">
                        {item.kind === 'work' ? 'Contract' : item.kind}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xl font-bold leading-snug tracking-[-0.015em] text-ink md:text-2xl">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block font-mono text-sm text-muted">{item.org}</span>
                    <span className="mt-2 block text-base leading-relaxed text-muted">{item.summary}</span>
                  </span>

                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-muted/75 transition-transform duration-300 ${
                      expanded ? 'rotate-180 text-accent' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`timeline-${item.id}`}
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-1.5 border-t border-line bg-[#FAF7F1] px-4 py-3">
                        {item.duties.map((duty) => (
                          <li key={duty} className="flex items-start gap-2 text-[15px] leading-relaxed text-muted">
                            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white text-accent ring-1 ring-line">
                              <BadgeCheck className="h-2.5 w-2.5" />
                            </span>
                            {duty}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                                  </AnimatePresence>
              </div>
              </div>
            </ScrollReveal>
          )
        })}
      </div>
      <NextSectionCue to="stack" label="Stack" />
    </section>
  )
}
