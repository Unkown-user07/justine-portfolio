import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ClipboardCopy, Download, FileText, Gamepad2, MapPin, Send } from 'lucide-react'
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

const baseButton =
  'inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-semibold transition-colors'

export default function Hero({ onOpenRecruiter, onExploreProjects, onPlayArcade, onContact }) {
  const reduce = useReducedMotion()
  const toast = useToast()
  const variants = reduce ? undefined : container
  const child = reduce ? undefined : item

  const copyCv = async () => {
    const copied = await copyText(buildAtsText())
    toast(copied ? 'ATS plain-text CV copied' : 'Copy blocked — open Recruiter view instead')
  }

  return (
    <motion.section
      id="home"
      variants={variants}
      initial={reduce ? undefined : 'hidden'}
      animate={reduce ? undefined : 'show'}
      className="scroll-mt-24"
    >
      <motion.div variants={child} className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          Available for work
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted/80">
          <MapPin className="h-2.5 w-2.5 shrink-0" />
          {PROFILE.locationShort}
        </span>
        <button
          type="button"
          onClick={onOpenRecruiter}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-ink transition hover:border-accent/50 hover:text-accent"
        >
          <FileText className="h-3 w-3 text-accent" /> Recruiter / ATS view
        </button>
      </motion.div>

      <div className="mt-4 flex flex-col gap-7 xl:flex-row xl:items-start xl:justify-between xl:gap-10">
        <div className="max-w-[560px]">
          <motion.p
            variants={child}
            className="font-mono text-[10.5px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-accent"
          >
            {PROFILE.role}
          </motion.p>
          <motion.h1
            variants={child}
            className="mt-2.5 text-balance text-[clamp(2.1rem,5.2vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink"
          >
            Build it once.
            <br className="hidden sm:block" />{' '}
            <span className="relative inline-block">
              Run it forever.
              <motion.span
                aria-hidden
                initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
                animate={reduce ? undefined : { scaleX: 1 }}
                transition={{ delay: 0.85, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                style={{ originX: 0 }}
                className="absolute -bottom-0.5 left-0 h-[3px] w-full rounded-full bg-accent/70"
              />
            </span>
          </motion.h1>
          <motion.p variants={child} className="mt-4 max-w-[540px] text-[14.5px] leading-relaxed text-muted">
            {PROFILE.subheadline}
          </motion.p>
        </div>

        <motion.div variants={child} className="flex shrink-0 flex-col gap-2.5 xl:pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <motion.a
              href={PROFILE.resume}
              download={PROFILE.resumeName}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`${baseButton} border border-accent/30 bg-accent-soft text-ink hover:border-accent/60`}
            >
              <Download className="h-3.5 w-3.5 text-accent" /> Download ATS Resume
            </motion.a>
            <motion.button
              type="button"
              onClick={copyCv}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`${baseButton} border border-line-strong bg-white text-ink hover:border-ink/25`}
            >
              <ClipboardCopy className="h-3.5 w-3.5 text-accent" /> Copy ATS Plain-Text CV
            </motion.button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              onClick={onExploreProjects}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`${baseButton} bg-ink text-white shadow-[0_8px_20px_-8px_rgba(24,24,27,0.55)] hover:bg-ink-soft`}
            >
              Explore Projects <ArrowRight className="h-3.5 w-3.5 text-accent" />
            </motion.button>
            <motion.button
              type="button"
              onClick={onPlayArcade}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`${baseButton} border border-line-strong bg-white text-ink hover:border-ink/25`}
            >
              <Gamepad2 className="h-3.5 w-3.5 text-accent" /> Play Arcade
            </motion.button>
            <motion.button
              type="button"
              onClick={onContact}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-1.5 rounded-full px-2 py-2.5 text-[12px] font-semibold text-muted transition-colors hover:text-accent"
            >
              <Send className="h-3.5 w-3.5" /> Get in touch
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.section>
  )
}
