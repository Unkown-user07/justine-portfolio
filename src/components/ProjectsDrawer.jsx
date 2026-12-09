import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Github, X } from 'lucide-react'
import { PROJECTS, PROJECT_FILTERS, PROFILE, resolveLink } from '../data/content.js'
import useDialog from '../hooks/useDialog.js'
import { TechTag } from './ui.jsx'

export default function ProjectsDrawer({ open, onClose, onSelectProject }) {
  const [filter, setFilter] = useState('All')
  const reduce = useReducedMotion()
  const panelRef = useDialog(open, onClose)

  const projects = useMemo(
    () => (filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category.includes(filter))),
    [filter],
  )

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="projects-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[3px]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.aside
            key="projects-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Project archive"
            tabIndex={-1}
            initial={reduce ? { x: 0, opacity: 0 } : { x: '100%' }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[600px] flex-col border-l border-line bg-canvas shadow-[-24px_0_60px_-30px_rgba(15,23,42,0.35)] focus:outline-none"
          >
            <div className="border-b border-line px-5 pb-4 pt-5 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-[9px]">Selected work</p>
                  <h2 className="mt-1 text-[24px] font-extrabold tracking-[-0.035em] text-ink">Projects</h2>
                  <p className="mt-1 text-[12px] text-muted">
                    {PROJECTS.length} builds · POS, Laravel, Python & browser apps
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  data-autofocus
                  aria-label="Close projects"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {PROJECT_FILTERS.map((item) => {
                  const isActive = filter === item
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFilter(item)}
                      aria-pressed={isActive}
                      className={`relative shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        isActive ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="project-filter-pill"
                          className="absolute inset-0 rounded-full border border-line-strong bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)]"
                          transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                        />
                      )}
                      <span className="relative">{item}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
              <motion.div layout className="grid grid-cols-1 gap-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {projects.map((project) => (
                    <motion.article
                      layout
                      key={project.id}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(event) => {
                        if (event.target.closest('a, button')) return
                        onSelectProject?.(project)
                      }}
                      className="card-surface group p-4 transition-colors hover:border-line-strong"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectProject?.(project)}
                            className="text-left text-[14px] font-bold leading-snug tracking-[-0.015em] text-ink transition-colors hover:text-accent"
                            aria-label={`Open case study for ${project.title}`}
                          >
                            {project.title}
                          </button>
                          <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted/75">
                            {project.tagline}
                          </p>
                        </div>
                        <a
                          href={resolveLink(project.repo)}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={`Open ${project.title} repository`}
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <p className="mt-2.5 line-clamp-3 text-[12px] leading-relaxed text-muted">{project.description}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {project.tech.map((tag) => (
                          <TechTag key={tag}>{tag}</TechTag>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                        <button
                          type="button"
                          onClick={() => onSelectProject?.(project)}
                          className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-ink/70 transition-colors hover:text-accent"
                        >
                          Case study
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                        <a
                          href={resolveLink(project.repo)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-muted transition-colors hover:text-accent"
                        >
                          <Github className="h-3.5 w-3.5" />
                          {project.repo ? 'Repository' : 'GitHub profile'}
                        </a>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>

            <div className="border-t border-line bg-canvas px-5 py-4 sm:px-7">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center justify-center gap-2 rounded-full bg-ink py-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-ink-soft"
              >
                <Github className="h-4 w-4 text-accent" />
                See everything on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
