import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Copy, Download, FileText, Printer, X } from 'lucide-react'
import { CREDENTIALS, LIVE_PROJECTS, PROFILE, STACK, STACK_GROUPS, TIMELINE } from '../data/content.js'
import { buildAtsText, FEATURED_ATS } from '../lib/ats.js'
import { copyText } from '../lib/clipboard.js'
import useDialog from '../hooks/useDialog.js'
import { useToast } from './Toast.jsx'

export default function RecruiterView({ open, onClose }) {
  const reduce = useReducedMotion()
  const panelRef = useDialog(open, onClose)
  const toast = useToast()

  const copyCv = async () => {
    const copied = await copyText(buildAtsText())
    toast(copied ? 'ATS plain-text CV copied' : 'Copy blocked — use Download ATS Resume')
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="recruiter-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[75] bg-ink/35 backdrop-blur-[4px] print:hidden"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="recruiter-panel"
            className="pointer-events-none fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6 print:static print:block print:p-0"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="recruiter-title"
              tabIndex={-1}
              className="pointer-events-auto relative flex max-h-[94svh] w-full max-w-[860px] flex-col overflow-hidden rounded-t-[22px] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(24,24,27,0.45)] focus:outline-none sm:rounded-[22px] print:max-h-none print:max-w-none print:border-0 print:shadow-none"
            >
              <div className="flex flex-col gap-2.5 border-b border-line bg-canvas px-4 py-3 sm:px-5 print:hidden">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">
                      <FileText className="h-3 w-3" /> Recruiter / ATS view
                    </p>
                    <h2
                      id="recruiter-title"
                      className="mt-1 text-[21px] font-extrabold leading-tight tracking-[-0.025em] text-ink"
                    >
                      Plain, parseable resume
                    </h2>
                    <p className="mt-0.5 text-[14px] leading-snug text-muted">
                      One column, standard headings, no graphics. Read it, copy it, or print it to PDF.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    data-autofocus
                    aria-label="Close recruiter view"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[14px] font-semibold text-white transition hover:bg-ink-soft"
                  >
                    <Printer className="h-3.5 w-3.5 text-accent" /> Print / Save as ATS PDF
                  </button>
                  <button
                    type="button"
                    onClick={copyCv}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-1.5 text-[14px] font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy plain text
                  </button>
                  <a
                    href={PROFILE.resume}
                    download={PROFILE.resumeName}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-[14px] font-semibold text-ink transition hover:border-accent/60"
                  >
                    <Download className="h-3.5 w-3.5 text-accent" /> Download resume PDF
                  </a>
                </div>
              </div>

              <div className="overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8 print:overflow-visible print:p-0">
                <article className="ats-sheet mx-auto max-w-[720px] text-[#18181B]">
                  <header>
                    <h1 className="text-[38px] font-bold leading-tight tracking-[-0.02em]">{PROFILE.name}</h1>
                    <p className="mt-1 text-[16px] font-semibold">{PROFILE.role}</p>
                    <p className="mt-1.5 text-[15px]">
                      {PROFILE.locationShort} ·{' '}
                      <a href={PROFILE.email} className="underline">
                        {PROFILE.emailAddress}
                      </a>{' '}
                      · {PROFILE.phone} ·{' '}
                      <a href={PROFILE.github} className="underline">
                        {PROFILE.github.replace('https://', '')}
                      </a>
                    </p>
                  </header>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Professional Summary
                    </h2>
                    <p className="mt-2 text-[15px] leading-relaxed">{PROFILE.bio}</p>
                  </section>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Technical Skills
                    </h2>
                    {STACK_GROUPS.map((group) => (
                      <div key={group} className="mt-2">
                        <h3 className="text-[15px] font-bold">{group}</h3>
                        <p className="text-[15px] leading-relaxed">
                          {STACK.filter((skill) => skill.group === group)
                            .map((skill) => skill.name)
                            .join(', ')}
                        </p>
                      </div>
                    ))}
                  </section>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Live Deployments
                    </h2>
                    {LIVE_PROJECTS.map((project) => (
                      <div key={project.id} className="mt-2">
                        <h3 className="text-[15px] font-bold">
                          {project.title} — {project.deployHost}
                        </h3>
                        <p className="break-all text-[14px] leading-relaxed">
                          <a href={project.live} className="underline">
                            {project.live}
                          </a>
                        </p>
                        {project.impact && <p className="text-[14px] leading-relaxed">{project.impact}</p>}
                      </div>
                    ))}
                  </section>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Experience
                    </h2>
                    {TIMELINE.filter((item) => item.kind === 'work').map((item) => (
                      <div key={item.id} className="mt-3">
                        <h3 className="text-[15.5px] font-bold">{item.title}</h3>
                        <p className="text-[15px]">
                          {item.org} · {item.period}
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
                          {item.duties.map((duty) => (
                            <li key={duty}>{duty}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Live &amp; Selected Projects
                    </h2>
                    {FEATURED_ATS.map((project) => (
                      <div key={project.id} className="mt-3">
                        <h3 className="text-[15.5px] font-bold">
                          {project.title} — {project.tech.join(', ')}
                        </h3>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
                          {project.impact && <li>{project.impact}</li>}
                          {project.features.slice(0, 3).map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>

                  <section className="mt-5">
                    <h2 className="border-b border-[#18181B]/20 pb-1 text-[16px] font-bold uppercase tracking-[0.08em]">
                      Education &amp; Certifications
                    </h2>
                    {CREDENTIALS.map((item) => (
                      <div key={item.title} className="mt-2">
                        <h3 className="text-[15.5px] font-bold">{item.title}</h3>
                        <p className="text-[15px]">{item.detail}</p>
                      </div>
                    ))}
                  </section>
                </article>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
