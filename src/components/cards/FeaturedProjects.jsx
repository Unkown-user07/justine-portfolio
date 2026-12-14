import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, FolderCode, Github } from 'lucide-react'
import { FEATURED } from '../../data/content.js'
import { BentoCard, SectionHeader, TechTag } from '../ui.jsx'

const AUTOPLAY_MS = 5200

export default function FeaturedProjects({ onOpenProjects, onSelectProject, className = '' }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const project = FEATURED[index]
  const timer = useRef(null)

  useEffect(() => {
    if (paused || reduce) return
    timer.current = setTimeout(() => {
      setIndex((i) => (i + 1) % FEATURED.length)
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer.current)
  }, [index, paused, reduce])

  const go = useCallback((step) => {
    setIndex((i) => (i + step + FEATURED.length) % FEATURED.length)
  }, [])

  return (
    <BentoCard
      sectionId="featured"
      className={`min-h-[368px] ${className}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <SectionHeader
        icon={FolderCode}
        title="Featured projects"
        subtitle="Systems, web apps, and tools built to solve real problems"
        action={
          <button
            type="button"
            onClick={onOpenProjects}
            className="group hidden shrink-0 items-center gap-1 rounded-full border border-line px-2.5 py-1 font-mono text-[13.5px] font-medium text-muted transition hover:border-ink/25 hover:text-ink xl:inline-flex"
          >
            All
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        }
      />

      <p className="sr-only" aria-live="polite">
        Showing {project.title}, project {index + 1} of {FEATURED.length}
      </p>

      <div className="relative mt-4 min-h-[284px] flex-1 overflow-hidden rounded-[14px] border border-line bg-[#FAF7F1] lg:min-h-[252px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-700"
          style={{
            background: `radial-gradient(120% 90% at 100% 0%, ${project.accent ?? '#F97316'}1f 0%, transparent 60%)`,
          }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#141e3009_1px,transparent_0)] [background-size:14px_14px]" />

        <AnimatePresence initial={false}>
          <motion.article
            key={project.id}
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Featured · {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous project"
                  className="grid h-6 w-6 place-items-center rounded-full border border-line bg-white/80 text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next project"
                  className="grid h-6 w-6 place-items-center rounded-full border border-line bg-white/80 text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectProject?.(project)}
              className="mt-3 block text-left"
              aria-label={`Open the ${project.title} case study`}
            >
              <h4 className="line-clamp-2 text-[21px] font-extrabold leading-tight tracking-[-0.025em] text-ink hover:text-ink/80">
                {project.title}
              </h4>
              <p className="mt-1 font-mono text-[13.5px] uppercase tracking-[0.08em] text-muted/80">{project.tagline}</p>
              <p className="mt-2.5 line-clamp-2 text-[15px] leading-relaxed text-muted">{project.description}</p>
            </button>

            <div className="mt-auto pt-3.5">
              <div className="flex flex-wrap gap-1.5">
                {project.tech.map((tag) => (
                  <TechTag key={tag}>{tag}</TechTag>
                ))}
              </div>
              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-[#D97706]"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-200" />
                  Launch Live App
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ) : (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group mt-3 inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-ink-soft"
                >
                  <Github className="h-3.5 w-3.5 text-accent" />
                  View on GitHub
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      <div className="mt-3.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5" aria-label="Select featured project">
          {FEATURED.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-current={i === index}
              aria-label={p.title}
              onClick={() => setIndex(i)}
              className="group -m-0.5 p-0.5"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  i === index ? 'h-1.5 w-5 bg-accent' : 'h-1.5 w-1.5 bg-line-strong group-hover:bg-muted/50'
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenProjects}
          className="group inline-flex items-center gap-1 font-mono text-[14px] font-medium text-muted transition hover:text-accent"
        >
          Browse all
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </BentoCard>
  )
}
