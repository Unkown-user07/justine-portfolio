import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Download, Github, Send } from 'lucide-react'
import { PROFILE } from '../data/content.js'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero({ onContact }) {
  const reduce = useReducedMotion()
  const variants = reduce ? undefined : container
  const child = reduce ? undefined : item

  return (
    <motion.section
      id="home"
      variants={variants}
      initial={reduce ? undefined : 'hidden'}
      animate={reduce ? undefined : 'show'}
      className="scroll-mt-24"
    >
      <motion.div variants={child} className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
          Portfolio · Philippines
        </p>
        <span className="hidden h-px w-8 bg-line-strong sm:block" />
        <p className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70 sm:block">
          Systems that keep running
        </p>
      </motion.div>

      <div className="mt-4 flex flex-col gap-7 xl:flex-row xl:items-start xl:justify-between xl:gap-10">
        <div className="max-w-[520px]">
          <motion.h2
            variants={child}
            className="text-balance text-[clamp(2.1rem,5.2vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink"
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
          </motion.h2>
          <motion.p variants={child} className="mt-4 max-w-[520px] text-[14.5px] leading-relaxed text-muted">
            {PROFILE.subheadline}
          </motion.p>
        </div>

        <motion.div variants={child} className="flex shrink-0 flex-wrap items-center gap-2.5 xl:pt-2">
          <motion.a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer noopener"
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2.5 text-[12.5px] font-semibold text-ink shadow-[0_1px_0_rgba(15,23,42,0.03)] transition-colors hover:border-ink/25"
          >
            <Github className="h-4 w-4" />
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </motion.a>
          <motion.a
            href={PROFILE.resume}
            download={PROFILE.resumeName}
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-4 py-2.5 text-[12.5px] font-semibold text-ink transition-colors hover:border-accent/60"
          >
            <Download className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-y-0.5" />
            Download Resume
          </motion.a>
          <motion.button
            type="button"
            onClick={onContact}
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(20,30,48,0.55)] transition-colors hover:bg-ink-soft"
          >
            <Send className="h-3.5 w-3.5 text-accent" />
            Get in touch
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  )
}
