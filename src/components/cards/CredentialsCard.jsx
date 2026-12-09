import { motion, useReducedMotion } from 'framer-motion'
import { Award, BadgeCheck } from 'lucide-react'
import { BentoCard, SectionHeader } from '../ui.jsx'

export default function CredentialsCard({ className = '' }) {
  const reduce = useReducedMotion()

  return (
    <BentoCard className={`min-h-[320px] overflow-hidden ${className}`}>
      <SectionHeader
        icon={Award}
        title="Credentials & focus"
        subtitle="Full-Stack Developer & Systems Builder"
      />

      <div className="relative mt-5 flex flex-1 items-center justify-center">
        <div
          aria-hidden
          className="absolute h-[150px] w-[150px] rounded-full border border-dashed border-line-strong/70"
        />
        <div
          aria-hidden
          className="absolute h-[190px] w-[190px] rounded-full border border-line/60"
        />

        <motion.div
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 34, ease: 'linear' }}
          className="absolute h-[150px] w-[150px]"
        >
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
          <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink/30" />
        </motion.div>

        <div className="relative grid h-[108px] w-[108px] place-items-center rounded-[30px] bg-gradient-to-br from-[#2A3852] via-[#141E30] to-[#0A111D] shadow-[0_18px_36px_-16px_rgba(15,23,42,0.7)] ring-1 ring-white/15">
          <div
            aria-hidden
            className="absolute inset-[5px] rounded-[26px] border border-white/10 bg-[radial-gradient(120%_120%_at_20%_0%,rgba(255,255,255,0.16),transparent_55%)]"
          />
          <div className="relative flex flex-col items-center">
            <span className="font-mono text-[24px] font-bold leading-none tracking-[-0.04em] text-white">JA</span>
            <span className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.28em] text-white/45">dev</span>
            <BadgeCheck className="mt-1.5 h-3.5 w-3.5 text-accent" />
          </div>

          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[30px]">
            {!reduce && (
              <motion.span
                className="absolute -top-10 h-[190%] w-9 rotate-[22deg] bg-gradient-to-r from-transparent via-white/30 to-transparent blur-[3px]"
                animate={{ x: [-70, 160] }}
                transition={{ repeat: Infinity, duration: 3.4, repeatDelay: 1.8, ease: 'easeInOut' }}
              />
            )}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-2.5">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 font-mono text-[10px] font-medium tracking-wide text-white shadow-[0_6px_16px_-8px_rgba(20,30,48,0.7)]">
          <span className="h-1 w-1 rounded-full bg-accent" />
          PHP <span className="text-white/35">•</span> Laravel <span className="text-white/35">•</span> Python
        </span>
        <p className="text-center font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
          Data first · ship small · iterate
        </p>
      </div>
    </BentoCard>
  )
}
