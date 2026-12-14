import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, ChevronDown, GraduationCap, Zap } from 'lucide-react'
import { TIMELINE } from '../data/content.js'

const ICONS = { work: Zap, education: GraduationCap, certification: BadgeCheck }

export default function ExperienceTimeline() {
  const [open, setOpen] = useState('technician')
  const reduce = useReducedMotion()

  return (
    <section id="experience" aria-labelledby="experience-title" className="scroll-mt-24">
      <div className="mb-4">
        <p className="eyebrow text-[9px]">Experience &amp; credentials</p>
        <h2
          id="experience-title"
          className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[30px]"
        >
          Field work meets coursework
        </h2>
        <p className="mt-1.5 max-w-[600px] text-[12.5px] leading-relaxed text-muted">
          The same discipline runs through both lanes: plan it, wire it, test it, document it. Expand each entry for the
          actual duties.
        </p>
      </div>

      <div className="relative ml-2.5 border-l border-line pl-5 sm:ml-3 sm:pl-7">
        {TIMELINE.map((item) => {
          const Icon = ICONS[item.kind]
          const expanded = open === item.id
          return (
            <div key={item.id} className="relative pb-3 last:pb-0">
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
                  className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-[#FCFAF6]"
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
                      <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-accent">
                        {item.period}
                      </span>
                      <span className="rounded-full border border-line bg-[#FAF7F1] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.06em] text-muted/60">
                        {item.kind === 'work' ? 'Contract' : item.kind}
                      </span>
                    </span>
                    <span className="mt-1 block text-[13.5px] font-extrabold leading-snug tracking-[-0.015em] text-ink">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block font-mono text-[9.5px] text-muted/70">{item.org}</span>
                    <span className="mt-1.5 block text-[11.5px] leading-relaxed text-muted">{item.summary}</span>
                  </span>

                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-muted/50 transition-transform duration-300 ${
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
                          <li key={duty} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted">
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
          )
        })}
      </div>
    </section>
  )
}
