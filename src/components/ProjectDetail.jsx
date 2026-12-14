import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, Copy, ExternalLink, FolderGit2, Github, X } from 'lucide-react'
import { resolveLink } from '../data/content.js'
import useDialog from '../hooks/useDialog.js'
import { copyText } from '../lib/clipboard.js'
import { useToast } from './Toast.jsx'
import { TechTag } from './ui.jsx'
import ProjectPreview from './ProjectPreview.jsx'

const TABS = ['Overview', 'Architecture', 'Code']

function flowFor(project) {
  if (project.workflow?.length) return project.workflow
  const host = project.deployHost ?? 'Hosting'
  return ['Client', 'API / Backend', host, 'Database']
}

export default function ProjectDetail({ project, onClose, onOpenArchive }) {
  const open = Boolean(project)
  const [active, setActive] = useState(project)
  const [tab, setTab] = useState('Overview')
  const toast = useToast()
  const reduce = useReducedMotion()
  const panelRef = useDialog(open, onClose)

  // Keep the last project mounted while the exit animation plays.
  useEffect(() => {
    if (project) setActive(project)
  }, [project])

  useEffect(() => {
    if (project) setTab('Overview')
  }, [project])

  const data = project || active

  const snippet =
    data?.code ??
    `// ${data?.title ?? 'Project'} — core stack\n${(data?.tech ?? []).map((tech) => `// ${tech}`).join('\n')}\n\n// Architecture:\n${(data?.architecture ?? []).map((line) => `// - ${line}`).join('\n')}`

  const copySnippet = async () => {
    const copied = await copyText(snippet)
    toast(copied ? 'Code sample copied' : 'Copy blocked — select the code and copy it')
  }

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
            className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-[4px]"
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
              className="pointer-events-auto relative flex max-h-[94svh] w-full max-w-[880px] flex-col overflow-hidden rounded-t-[24px] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(24,24,27,0.5)] focus:outline-none sm:rounded-[24px]"
            >
              <div
                aria-hidden
                className="h-1.5 w-full shrink-0"
                style={{ background: `linear-gradient(90deg, ${data.accent ?? '#EA580C'}, ${data.accent ?? '#EA580C'}33)` }}
              />

              <div className="flex items-start justify-between gap-4 px-5 pt-4 sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.12em] text-accent">
                      {data.liveDeployed ? 'Live deployed' : 'Case study'} · {data.year}
                    </p>
                    {data.liveDeployed && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-emerald-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />
                        Live
                      </span>
                    )}
                  </div>
                  <h2
                    id="project-detail-title"
                    className="mt-1.5 text-[27px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]"
                  >
                    {data.title}
                  </h2>
                  <p className="mt-1 font-mono text-[14px] uppercase tracking-[0.06em] text-muted">{data.tagline}</p>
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

              <div className="mt-3 flex shrink-0 gap-1 overflow-x-auto border-b border-line px-5 sm:px-6">
                {TABS.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    role="tab"
                    aria-selected={tab === entry}
                    onClick={() => setTab(entry)}
                    className={`relative shrink-0 px-3 py-2.5 text-[14px] font-semibold transition-colors ${
                      tab === entry ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {entry}
                    {tab === entry && (
                      <motion.span
                        layoutId="project-tab-underline"
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-accent"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
                {tab === 'Overview' && (
                  <div className="grid gap-5 md:grid-cols-[1.05fr_0.95fr]">
                    <div>
                      <p className="text-[15px] leading-relaxed text-muted">{data.description}</p>

                      {(data.problem || data.impact) && (
                        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                          {data.problem && (
                            <div className="rounded-[10px] border border-line bg-canvas p-3">
                              <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">
                                Problem
                              </p>
                              <p className="mt-1 text-[14px] leading-relaxed text-muted">{data.problem}</p>
                            </div>
                          )}
                          {data.impact && (
                            <div className="rounded-[10px] border border-accent/25 bg-accent-soft p-3">
                              <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-accent">
                                Impact
                              </p>
                              <p className="mt-1 text-[14px] leading-relaxed text-ink/80">{data.impact}</p>
                            </div>
                          )}
                        </div>
                      )}

                      <h3 className="mt-5 font-mono text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">
                        Key features
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {data.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-[15px] leading-snug text-muted">
                            <span className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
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
                    </div>

                    <div className="flex flex-col gap-3">
                      <ProjectPreview project={data} />

                      {data.live && (
                        <a
                          href={data.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-center gap-2 rounded-full bg-accent py-3 text-[15px] font-semibold text-white shadow-[0_12px_28px_-14px_rgba(234,88,12,0.9)] transition hover:bg-[#D97706]"
                        >
                          <span className="h-2 w-2 rounded-full bg-emerald-200" />
                          Launch Live App
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      )}

                      <div className="flex flex-col gap-2">
                        <a
                          href={resolveLink(data.repo)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-center gap-2 rounded-full border border-line-strong py-2.5 text-[14px] font-semibold text-ink transition hover:border-ink/30"
                        >
                          <Github className="h-4 w-4 text-accent" />
                          {data.repo ? 'View repository' : 'See GitHub profile'}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={onOpenArchive}
                          className="flex items-center justify-center gap-2 rounded-full border border-line-strong py-2.5 text-[14px] font-semibold text-ink transition hover:border-ink/30"
                        >
                          <FolderGit2 className="h-3.5 w-3.5 text-accent" />
                          Browse all projects
                        </button>
                      </div>

                      {data.live && (
                        <p className="break-all font-mono text-[12px] leading-relaxed text-muted/70">
                          {data.live} · hosted on {data.deployHost}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {tab === 'Architecture' && (
                  <div>
                    <p className="text-[15px] leading-relaxed text-muted">
                      {data.liveDeployed
                        ? `This system runs in production on ${data.deployHost}. Requests move through the flow below.`
                        : 'How the parts of this system connect, from the browser to storage.'}
                    </p>

                    <div className="mt-4 flex flex-col gap-2 rounded-[14px] border border-line bg-canvas p-4 sm:flex-row sm:items-center">
                      {flowFor(data).map((node, index, list) => (
                        <div key={node} className="flex flex-1 items-center gap-2">
                          <div className="flex-1 rounded-[10px] border border-line bg-white px-2.5 py-3 text-center">
                            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted/70">
                              {index === 0 ? 'Client' : index === list.length - 1 ? 'Storage' : 'Service'}
                            </p>
                            <p className="mt-1 text-[14px] font-bold text-ink">{node}</p>
                          </div>
                          {index < list.length - 1 && (
                            <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-accent sm:rotate-0" />
                          )}
                        </div>
                      ))}
                    </div>

                    <h3 className="mt-5 font-mono text-[13px] font-semibold uppercase tracking-[0.1em] text-ink/70">
                      Stack &amp; data notes
                    </h3>
                    <ul className="mt-2 space-y-2 rounded-[12px] border border-line bg-canvas p-3.5">
                      {data.architecture.map((entry) => (
                        <li key={entry} className="flex items-start gap-2 text-[14px] leading-relaxed text-muted">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                          {entry}
                        </li>
                      ))}
                    </ul>

                    {data.live && (
                      <a
                        href={data.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3.5 py-2 text-[14px] font-semibold text-ink transition hover:border-accent/60"
                      >
                        <ExternalLink className="h-4 w-4 text-accent" /> Open live deployment
                      </a>
                    )}
                  </div>
                )}

                {tab === 'Code' && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.1em] text-muted">
                        Sample snippet · {data.deployHost ?? data.tech[0]}
                      </p>
                      <button
                        type="button"
                        onClick={copySnippet}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-1.5 text-[13px] font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy code
                      </button>
                    </div>

                    <pre className="mt-3 overflow-x-auto rounded-[12px] border border-ink/20 bg-[#1B1B1F] p-4 text-[13.5px] leading-relaxed text-[#F4F1EA]">
                      <code>
                        {snippet.split('\n').map((line, index) => (
                          <span key={`${line}-${index}`} className="block">
                            <span className="mr-3 inline-block w-5 select-none text-right text-white/25">
                              {index + 1}
                            </span>
                            <span
                              className={
                                line.trimStart().startsWith('#') || line.trimStart().startsWith('//')
                                  ? 'text-[#A8A29E]'
                                  : 'text-[#F4F1EA]'
                              }
                            >
                              {line}
                            </span>
                          </span>
                        ))}
                      </code>
                    </pre>

                    <p className="mt-2 text-[13px] leading-relaxed text-muted/80">
                      Short excerpt for review. Open the repository for the full source.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
