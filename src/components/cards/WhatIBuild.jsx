import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Building2, Gamepad2, Layers, ScanLine, TerminalSquare } from 'lucide-react'
import { SERVICES } from '../../data/content.js'
import { BentoCard, SectionHeader } from '../ui.jsx'

const ICONS = {
  scan: ScanLine,
  layers: Layers,
  terminal: TerminalSquare,
  building: Building2,
  gamepad: Gamepad2,
}

export default function WhatIBuild({ onOpenProjects, className = '' }) {
  const reduce = useReducedMotion()

  return (
    <BentoCard className={`min-h-[320px] ${className}`}>
      <SectionHeader
        icon={Layers}
        title="What I build"
        subtitle="Solutions I develop for businesses and teams"
      />

      <ul className="mt-3.5 flex flex-1 flex-col justify-between gap-0.5">
        {SERVICES.map((service) => {
          const Icon = ICONS[service.icon]
          return (
            <li key={service.title}>
              <motion.button
                type="button"
                onClick={onOpenProjects}
                whileHover={reduce ? undefined : { x: 4 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="group flex w-full items-center gap-2.5 rounded-[10px] border border-transparent px-2 py-[7px] text-left transition-colors hover:border-accent/15 hover:bg-accent-soft/70"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#F5F2EB] text-ink/70 transition-colors group-hover:bg-white group-hover:text-accent">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold leading-tight text-ink">{service.title}</span>
                  <span className="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.06em] text-muted/70">
                    {service.detail}
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-accent" />
              </motion.button>
            </li>
          )
        })}
      </ul>
    </BentoCard>
  )
}
