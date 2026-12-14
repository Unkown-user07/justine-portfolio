import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Circle } from 'lucide-react'
import { TechTag } from './ui.jsx'

const TABS = ['Overview', 'Key features', 'Stack']

export default function ProjectPreview({ project }) {
  const [tab, setTab] = useState(0)
  const reduce = useReducedMotion()
  const repo = project.repo || 'github.com/Unkown-user07'

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="overflow-hidden rounded-[14px] border border-line bg-[#FCFBF7] shadow-[0_14px_30px_-20px_rgba(15,23,42,0.35)]"
    >
      <div className="flex items-center gap-2 border-b border-line bg-white/80 px-3 py-2">
        <div className="flex items-center gap-1" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-[#F87171]/80" />
          <span className="h-2 w-2 rounded-full bg-[#FBBF24]/80" />
          <span className="h-2 w-2 rounded-full bg-[#34D399]/80" />
        </div>
        <div className="ml-1 flex min-w-0 flex-1 items-center gap-1 rounded-md bg-[#F4F2EC] px-2 py-1">
          <Circle className="h-2 w-2 shrink-0 fill-emerald-500 text-emerald-500" />
          <span className="truncate font-mono text-[12.5px] text-muted">{repo.replace('https://', '')}</span>
        </div>
        <span className="hidden shrink-0 rounded-full border border-line bg-white px-1.5 py-[1px] font-mono text-[12px] uppercase tracking-[0.08em] text-muted sm:inline">
          preview
        </span>
      </div>

      <div
        className="relative px-3.5 pb-3.5 pt-3"
        style={{ background: `linear-gradient(160deg, ${project.accent ?? '#F97316'}12, transparent 60%)` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-accent">interactive concept</p>
            <p className="mt-0.5 truncate text-[15.5px] font-bold tracking-[-0.01em] text-ink">{project.title}</p>
          </div>
          <span
            className="shrink-0 rounded-full px-1.5 py-[2px] font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-white"
            style={{ backgroundColor: project.accent ?? '#F97316' }}
          >
            {project.status}
          </span>
        </div>

        <div className="mt-2.5 flex gap-1" role="tablist" aria-label={`${project.title} preview`}>
          {TABS.map((label, index) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === index}
              onClick={() => setTab(index)}
              className={`relative rounded-full px-2 py-1 font-mono text-[12.5px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                tab === index ? 'text-ink' : 'text-muted/70 hover:text-ink'
              }`}
            >
              {tab === index && (
                <motion.span
                  layoutId={`preview-tab-${project.id}`}
                  className="absolute inset-0 rounded-full border border-line bg-white shadow-[0_2px_5px_rgba(15,23,42,0.06)]"
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>

        <div className="mt-2.5 min-h-[112px] rounded-[9px] border border-line/80 bg-white/80 p-2.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 0 && (
                <div>
                  <p className="line-clamp-3 text-[14px] leading-relaxed text-muted">{project.description}</p>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[12.5px] uppercase tracking-[0.08em] text-muted/70">
                    <span>{project.year}</span>
                    <span className="h-1 w-1 rounded-full bg-line-strong" />
                    <span>{project.category.join(' · ')}</span>
                  </div>
                </div>
              )}

              {tab === 1 && (
                <ul className="space-y-1.5">
                  {project.features.slice(0, 3).map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5 text-[14px] leading-snug text-muted">
                      <span className="mt-[4px] h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              {tab === 2 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((tech) => (
                    <TechTag key={tech}>{tech}</TechTag>
                  ))}
                  <span className="inline-flex items-center gap-1 rounded-md border border-line bg-[#FAF7F1] px-2 py-1 font-mono text-[13.5px] text-muted">
                    <ArrowUpRight className="h-3 w-3" />
                    {project.repo ? 'public repo' : 'private build'}
                  </span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-2 text-center font-mono text-[7.5px] uppercase tracking-[0.12em] text-muted/50">
          Concept preview · tab through the panes
        </p>
      </div>
    </motion.div>
  )
}
