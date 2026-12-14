import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardCopy,
  Download,
  FileText,
  Gamepad2,
  MapPin,
  RadioTower,
  Send,
  Wrench,
} from 'lucide-react'
import { PROFILE } from '../data/content.js'
import { buildAtsText } from '../lib/ats.js'
import { copyText } from '../lib/clipboard.js'
import { useToast } from './Toast.jsx'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

const MODES = {
  engineer: {
    id: 'engineer',
    label: 'Full-Stack Engineer',
    icon: RadioTower,
    headline: 'Ship systems that keep running.',
    summary:
      'I build full-stack web apps for real operations: POS terminals, inventory control, billing portals, campus feedback and youth governance. Two of them run live in production today.',
    chips: ['Laravel', 'React', 'Next.js', 'PHP', 'MySQL', 'Python'],
    proof: '2 live deployments · 8 shipped systems',
  },
  technician: {
    id: 'technician',
    label: 'EIM Solar Technician',
    icon: Wrench,
    headline: 'Wire it right the first time.',
    summary:
      'EIM-certified electrical and solar technician doing contract work in Davao Del Sur: PEC-compliant wiring, panel boards, off-grid and hybrid solar setups, plus multimeter fault tracing.',
    chips: ['PEC wiring', 'Solar PV', 'Panel boards', 'Load testing', 'Fault tracing'],
    proof: 'EIM certified 2024 · contract work 2025 – present',
  },
}

const baseButton =
  'inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors'

export default function Hero({ onOpenRecruiter, onExploreProjects, onPlayArcade, onContact, onOpenPalette }) {
  const reduce = useReducedMotion()
  const toast = useToast()
  const [mode, setMode] = useState(MODES.engineer)
  const variants = reduce ? undefined : container
  const child = reduce ? undefined : item

  const copyCv = async () => {
    const copied = await copyText(buildAtsText())
    toast(copied ? 'ATS plain-text CV copied' : 'Copy blocked — open the ATS Recruiter View')
  }

  return (
    <motion.section
      id="home"
      variants={variants}
      initial={reduce ? undefined : 'hidden'}
      animate={reduce ? undefined : 'show'}
      className="scroll-mt-24"
    >
      <motion.div variants={child} className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-emerald-800">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Available for Full-Stack &amp; Technical Roles
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.08em] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {PROFILE.locationShort}
        </span>
        <button
          type="button"
          onClick={onOpenPalette}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-3 py-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-ink transition hover:border-accent/50 hover:text-accent"
        >
          Quick Jump <span className="rounded border border-line bg-canvas px-1.5 py-0.5">⌘K</span>
        </button>
      </motion.div>

      <div className="mt-5 grid gap-7 xl:grid-cols-[1.15fr_0.85fr] xl:items-start xl:gap-10">
        <div>
          {/* Dual-discipline switcher */}
          <motion.div
            variants={child}
            role="tablist"
            aria-label="Choose a discipline"
            className="inline-flex rounded-full border border-line bg-white p-1"
          >
            {Object.values(MODES).map((entry) => {
              const Icon = entry.icon
              const active = mode.id === entry.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(entry)}
                  className={`relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-mode-pill"
                      className="absolute inset-0 rounded-full bg-accent-soft ring-1 ring-accent/30"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className={`relative h-4 w-4 ${active ? 'text-accent' : ''}`} />
                  <span className="relative">{entry.label}</span>
                </button>
              )
            })}
          </motion.div>

          <motion.h1
            variants={child}
            className="mt-4 text-balance text-[clamp(2.4rem,5.6vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink"
          >
            {mode.headline}
          </motion.h1>

          <motion.p variants={child} className="mt-4 max-w-[600px] text-[17px] leading-relaxed text-muted">
            {mode.summary}
          </motion.p>

          <motion.div variants={child} className="mt-4 flex flex-wrap items-center gap-2">
            {mode.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-line bg-white/70 px-2.5 py-1 font-mono text-[13px] font-medium text-ink/75"
              >
                {chip}
              </span>
            ))}
          </motion.div>
          <motion.p variants={child} className="mt-2.5 font-mono text-[13px] uppercase tracking-[0.06em] text-accent">
            {mode.proof}
          </motion.p>
        </div>

        <motion.div variants={child} className="flex shrink-0 flex-col gap-2.5 xl:pt-1">
          <button
            type="button"
            onClick={onExploreProjects}
            className={`${baseButton} justify-center bg-ink text-white shadow-[0_10px_24px_-10px_rgba(24,24,27,0.6)] hover:bg-ink-soft`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none" />
            Live Systems <ArrowRight className="h-4 w-4 text-accent" />
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onPlayArcade}
              className={`${baseButton} justify-center border border-line-strong bg-white text-ink hover:border-ink/25`}
            >
              <Gamepad2 className="h-4 w-4 text-accent" /> Play Arcade
            </button>
            <button
              type="button"
              onClick={onOpenRecruiter}
              className={`${baseButton} justify-center border border-accent/30 bg-accent-soft text-ink hover:border-accent/60`}
            >
              <FileText className="h-4 w-4 text-accent" /> ATS CV
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={PROFILE.resume}
              download={PROFILE.resumeName}
              className={`${baseButton} justify-center border border-line-strong bg-white text-ink hover:border-ink/25`}
            >
              <Download className="h-4 w-4 text-accent" /> Download PDF
            </a>
            <button
              type="button"
              onClick={copyCv}
              className={`${baseButton} justify-center border border-line-strong bg-white text-ink hover:border-ink/25`}
            >
              <ClipboardCopy className="h-4 w-4 text-accent" /> Copy ATS text
            </button>
          </div>
          <button
            type="button"
            onClick={onContact}
            className="group mt-1 inline-flex items-center justify-center gap-1.5 rounded-full py-1 text-[14px] font-semibold text-muted transition-colors hover:text-accent"
          >
            <Send className="h-4 w-4" /> Hire me / get in touch
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
