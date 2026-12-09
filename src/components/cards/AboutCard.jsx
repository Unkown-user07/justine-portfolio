import { motion, useReducedMotion } from 'framer-motion'
import { Code2, Network, Rocket, UserRound } from 'lucide-react'
import { ABOUT_INTRO, POLAROIDS } from '../../data/content.js'
import { BentoCard, SectionHeader } from '../ui.jsx'

const ICONS = [Code2, Network, Rocket]

const REST = [
  { x: '-58%', y: 4, rotate: -9 },
  { x: '-50%', y: -2, rotate: 1 },
  { x: '-42%', y: 6, rotate: 10 },
]

const HOVER = [
  { x: '-92%', y: -6, rotate: -14, scale: 1.02 },
  { x: '-50%', y: -14, rotate: 0, scale: 1.05 },
  { x: '-8%', y: -6, rotate: 14, scale: 1.02 },
]

export default function AboutCard({ className = '' }) {
  const reduce = useReducedMotion()

  return (
    <BentoCard sectionId="about" className={`min-h-[300px] overflow-hidden ${className}`}>
      <SectionHeader icon={UserRound} title="About" subtitle="Who I am and how I build" />

      <p className="mt-3.5 text-[11.5px] leading-relaxed text-muted">{ABOUT_INTRO}</p>

      <motion.div
        initial="rest"
        whileHover={reduce ? undefined : 'hover'}
        animate="rest"
        className="relative mt-auto flex h-[172px] items-center justify-center pt-4"
      >
        <span className="absolute bottom-1 left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-line-strong to-transparent" />
        {POLAROIDS.map((card, i) => {
          const Icon = ICONS[i]
          return (
            <motion.div
              key={card.title}
              variants={{
                rest: { ...REST[i], scale: 1 },
                hover: HOVER[i],
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.8 }}
              style={{ zIndex: i + 1, left: '50%' }}
              className="absolute top-2 w-[112px] origin-bottom cursor-default rounded-[9px] border border-line bg-white p-[7px] pb-0 shadow-[0_12px_26px_-14px_rgba(15,23,42,0.35)]"
            >
              <div
                className="relative grid h-[78px] place-items-center overflow-hidden rounded-[5px]"
                style={{ background: `linear-gradient(150deg, ${card.tint}55, ${card.tint}18)` }}
              >
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-40 [background-image:linear-gradient(#141e3008_1px,transparent_1px),linear-gradient(90deg,#141e3008_1px,transparent_1px)] [background-size:10px_10px]"
                />
                <Icon className="relative h-6 w-6 text-ink/60" strokeWidth={1.6} />
              </div>
              <div className="px-0.5 py-2 text-center">
                <p className="text-[10px] font-bold leading-tight text-ink">{card.title}</p>
                <p className="mt-0.5 truncate font-mono text-[7.5px] uppercase tracking-[0.05em] text-muted/70">
                  {card.caption}
                </p>
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </BentoCard>
  )
}
