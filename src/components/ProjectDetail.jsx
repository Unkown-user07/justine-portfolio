import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, FolderGit2, Github, X } from 'lucide-react'
import { resolveLink } from '../data/content.js'
import useDialog from '../hooks/useDialog.js'
import { TechTag } from './ui.jsx'
import ProjectPreview from './ProjectPreview.jsx'

export default function ProjectDetail({ project, onClose, onOpenArchive }) {
  const open = Boolean(project)
  const [active, setActive] = useState(project)
  const reduce = useReducedMotion()
  const panelRef = useDialog(open, onClose)

  // Keep the last project mounted while the exit animation plays.
  useEffect(() => {
    if (project) setActive(project)
  }, [project])

  const data = project || active

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="project-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-ink/35 backdrop-blur-[4px]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && data && (
          <motion.div
            key="project-detail-panel"
            className="pointer-events-none fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-detail-title"
              tabIndex={-1}
              className="pointer-events-auto relative max-h-[94svh] w-full max-w-[820px] overflow-y-auto overscroll-contain rounded-t-[24px] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] focus:outline-none sm:rounded-[24px]"
            >
              <div
                aria-hidden
                className="h-1.5 w-full"
                style={{ background: `linear-gradient(90deg, ${data.accent ?? '#F97316'}, ${data.accent ?? '#F97316'}33)` }}
              />

              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">
                      Architecture · {data.status} · {data.year}
                    </p>
                    <h2
                      id="project-detail-title"
                      className="mt-1.5 text-[22px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[26px]"
                    >
                      {data.title}
                    </h2>
                    <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">{data.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    data-autofocus
                    aria-label="Close project details"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-[1.05fr_0.95fr]">
                  <div>
                    <p className="text-[12.5px] leading-relaxed text-muted">{data.description}</p>

                    {(data.problem || data.impact) && (
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {data.problem && (
                          <div className="rounded-[10px] border border-line bg-[#FAF7F1] p-2.5">
                            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-muted/60">
                              Problem
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-muted">{data.problem}</p>
                          </div>
                        )}
                        {data.impact && (
                          <div className="rounded-[10px] border border-accent/25 bg-accent-soft p-2.5">
                            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-accent">
                              Impact
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-ink/80">{data.impact}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <h3 className="mt-4 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink/70">
                      Key features built
                    </h3>
                    <ul className="mt-2.5 space-y-2">
                      {data.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-[12px] leading-snug text-muted">
                          <span className="mt-[1px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {data.tech.map((tech) => (
                        <TechTag key={tech}>{tech}</TechTag>
                      ))}
                    </div>

                    {data.architecture?.length > 0 && (
                      <>
                        <h3 className="mt-4 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink/70">
                          Architecture, workflow &amp; stack
                        </h3>
                        <ul className="mt-2 space-y-1.5 rounded-[12px] border border-line bg-[#FAF7F1] p-3">
                          {data.architecture.map((entry) => (
                            <li key={entry} className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-muted">
                              <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                              {entry}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    <ProjectPreview project={data} />

                    <div className="flex flex-col gap-2">
                      <a
                        href={resolveLink(data.repo)}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group flex items-center justify-center gap-2 rounded-full bg-ink py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-ink-soft"
                      >
                        <Github className="h-4 w-4 text-accent" />
                        {data.repo ? 'View repository' : 'See GitHub profile'}
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                      {data.live && (
                        <a
                          href={data.live}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="flex items-center justify-center gap-2 rounded-full border border-line-strong py-2.5 text-[12px] font-semibold text-ink transition hover:border-ink/30"
                        >
                          Live demo
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={onOpenArchive}
                        className="flex items-center justify-center gap-2 rounded-full border border-line-strong py-2.5 text-[12px] font-semibold text-ink transition hover:border-ink/30"
                      >
                        <FolderGit2 className="h-3.5 w-3.5 text-accent" />
                        Browse all projects
                      </button>
                    </div>

                    {!data.repo && (
                      <p className="font-mono text-[8.5px] leading-relaxed text-muted/60">
                        This build lives outside the public GitHub repo list — the button opens the profile instead.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
