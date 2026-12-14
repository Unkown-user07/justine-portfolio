import { motion, useReducedMotion } from 'framer-motion'
import { Award, BadgeCheck, GraduationCap, Zap } from 'lucide-react'
import { CREDENTIALS, CREDENTIAL_BADGE } from '../../data/content.js'
import { BentoCard, SectionHeader } from '../ui.jsx'

const ICONS = { education: GraduationCap, electrical: Zap }

export default function CredentialsCard({ className = '' }) {
  const reduce = useReducedMotion()

  return (
    <BentoCard className={`min-h-[320px] overflow-hidden ${className}`}>
      <SectionHeader
        icon={Award}
        title="Credentials & focus"
        subtitle="BSIT student & EIM-certified technician"
      />

      <div className="relative mt-2 flex min-h-[158px] flex-1 items-center justify-center">
        <div
          aria-hidden
          className="absolute h-[118px] w-[118px] rounded-full border border-dashed border-line-strong/70"
        />
        <div aria-hidden className="absolute h-[150px] w-[150px] rounded-full border border-line/60" />

        <motion.div
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 34, ease: 'linear' }}
          className="absolute h-[118px] w-[118px]"
        >
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
          <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink/30" />
        </motion.div>

        <div className="relative grid h-[92px] w-[92px] place-items-center rounded-[26px] bg-gradient-to-br from-[#2A3852] via-[#141E30] to-[#0A111D] shadow-[0_18px_36px_-16px_rgba(15,23,42,0.7)] ring-1 ring-white/15">
          <div
            aria-hidden
            className="absolute inset-[5px] rounded-[22px] border border-white/10 bg-[radial-gradient(120%_120%_at_20%_0%,rgba(255,255,255,0.16),transparent_55%)]"
          />
          <div className="relative flex flex-col items-center">
            <span className="font-mono text-[21px] font-bold leading-none tracking-[-0.04em] text-white">JA</span>
            <span className="mt-1 font-mono text-[7px] uppercase tracking-[0.28em] text-white/45">dev</span>
            <BadgeCheck className="mt-1 h-3 w-3 text-accent" />
          </div>

          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[26px]">
            {!reduce && (
              <motion.span
                className="absolute -top-10 h-[190%] w-9 rotate-[22deg] bg-gradient-to-r from-transparent via-white/30 to-transparent blur-[3px]"
                animate={{ x: [-60, 140] }}
                transition={{ repeat: Infinity, duration: 3.4, repeatDelay: 1.8, ease: 'easeInOut' }}
              />
            )}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-col items-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 font-mono text-[13.5px] font-medium tracking-wide text-white shadow-[0_6px_16px_-8px_rgba(20,30,48,0.7)]">
          <span className="h-1 w-1 rounded-full bg-accent" />
          {CREDENTIAL_BADGE}
        </span>
      </div>

      <ul className="mt-3 space-y-1.5">
        {CREDENTIALS.map((credential) => {
          const Icon = ICONS[credential.icon]
          return (
            <li
              key={credential.title}
              className="flex items-start gap-2 rounded-[10px] border border-line bg-[#FAF7F1] px-2.5 py-2"
            >
              <span className="mt-[1px] grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-white text-accent">
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-bold leading-snug text-ink">{credential.title}</span>
                <span className="mt-0.5 block font-mono text-[12.5px] leading-snug text-muted/75">
                  {credential.detail}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </BentoCard>
  )
}
