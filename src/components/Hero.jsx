import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Download, FileText, MapPin, Mouse } from 'lucide-react'
import { PROFILE } from '../data/content.js'
import { ProfileImage } from './ui.jsx'

const MARQUEE = 'JUSTINE DAVE • FULL-STACK DEVELOPER • EIM SOLAR TECHNICIAN • '

const DISCIPLINES = {
  software: {
    id: 'software',
    label: 'Software Engineering',
    note: 'Laravel, React, Next.js and Python systems — two running live in production.',
  },
  solar: {
    id: 'solar',
    label: 'EIM / Solar Systems',
    note: 'PEC-compliant wiring, panel boards, off-grid and hybrid solar, plus fault tracing.',
  },
}

export default function Hero({ onExploreWork, onOpenAts }) {
  const reduce = useReducedMotion()
  const [discipline, setDiscipline] = useState(DISCIPLINES.software)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const frameRef = useRef(null)

  const handleTilt = (event) => {
    if (reduce) return
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: py * -6, y: px * 8 })
  }

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pb-8 pt-24 sm:px-8 sm:pb-10 sm:pt-28"
    >
      {/* Studio glow behind the portrait */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.28),transparent_65%)] blur-2xl sm:h-[680px] sm:w-[680px]"
      />

      {/* Oversized kinetic outline marquee */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[42%] z-0 -translate-y-1/2 select-none overflow-hidden"
      >
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span
              key={copy}
              className="marquee-outline shrink-0 whitespace-nowrap pr-6 text-6xl font-black tracking-tight md:text-8xl"
            >
              {MARQUEE}
            </span>
          ))}
        </div>
      </div>

      {/* Centered portrait stage */}
      <div className="relative z-10 flex flex-1 items-center justify-center py-6">
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div
            ref={frameRef}
            onPointerMove={handleTilt}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            className="glass-panel portrait-glow rounded-[30px] p-2 transition-transform duration-300 ease-out"
            style={{
              transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            <div className="relative h-[min(52vh,460px)] w-[min(68vw,300px)] overflow-hidden rounded-[24px] bg-canvas sm:h-[min(56vh,520px)] sm:w-[min(34vw,340px)]">
              <ProfileImage
                alt={`Portrait of ${PROFILE.name}`}
                loading="eager"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.04]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/55 via-transparent to-transparent"
              />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 backdrop-blur-md">
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.1em] text-white/85">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Open to work
                </span>
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-white/60">PH · UTC+8</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom row: role block, scroll cue */}
      <div className="relative z-20 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-[560px]">
          <p className="flex items-center gap-2 font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-emerald-500">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Available for work
          </p>
          <h1 className="mt-2 text-balance text-[clamp(2.4rem,5.4vw,4.2rem)] font-black leading-[0.98] tracking-[-0.05em] text-ink">
            Full-Stack Developer
            <span className="text-accent"> &amp; </span>
            Solar Tech
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {Object.values(DISCIPLINES).map((entry) => {
              const isActive = discipline.id === entry.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setDiscipline(entry)}
                  aria-pressed={isActive}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                    isActive
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-white/50 text-muted hover:border-accent/50 hover:text-ink'
                  }`}
                >
                  {entry.label}
                </button>
              )
            })}
          </div>
          <p className="mt-2.5 max-w-[480px] text-[16px] leading-relaxed text-muted">{discipline.note}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.08em] text-muted">
              <MapPin className="h-3.5 w-3.5 text-accent" /> {PROFILE.locationShort}
            </span>
            <button
              type="button"
              onClick={onOpenAts}
              className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-accent transition hover:text-ink"
            >
              <FileText className="h-3.5 w-3.5" /> ATS CV
            </button>
            <a
              href={PROFILE.resume}
              download={PROFILE.resumeName}
              className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-accent transition hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" /> PDF
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-muted transition hover:text-accent"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onExploreWork}
              className="group inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white/50 px-3.5 py-1.5 text-[14px] font-bold text-ink transition hover:border-accent/60 hover:text-accent"
            >
              View Work
              <ArrowDown className="h-4 w-4 text-accent transition-transform group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-center scroll cue, clear of the quick-chat button. */}
      <button
        type="button"
        onClick={onExploreWork}
        aria-label="Scroll to work"
        className="absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-muted transition-colors hover:text-accent md:flex"
      >
        <span className="grid h-9 w-6 place-items-start justify-center rounded-full border border-line-strong pt-1.5">
          <Mouse className="h-3.5 w-3.5 animate-bounce motion-reduce:animate-none" />
        </span>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">Scroll</span>
      </button>
    </section>
  )
}
