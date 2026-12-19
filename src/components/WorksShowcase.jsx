import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ExternalLink, Github, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { PROJECTS, PROJECT_GROUPS, resolveLink } from '../data/content.js'
import { projectUsesSkill } from '../lib/skills.js'
import ScrollReveal from './ScrollReveal.jsx'
import NextSectionCue from './NextSectionCue.jsx'
import SplitReveal from './SplitReveal.jsx'
import { TechTag } from './ui.jsx'

function ProjectCard({ project, index, onSelectProject }) {
  const reduce = useReducedMotion()

  return (
    <motion.article
      layout
      data-cursor="VIEW"
      whileHover={reduce ? undefined : { y: -4 }}
      className="card-surface card-hover group flex h-full min-w-0 flex-col overflow-hidden"
    >
      <div
        aria-hidden
        className="relative h-24 overflow-hidden border-b border-line"
        style={{ background: `linear-gradient(135deg, ${project.accent}1f, ${project.accent}08 55%, transparent)` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#141e3010_1px,transparent_0)] [background-size:14px_14px]" />
        <span className="absolute left-4 top-4 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-muted/85">
          {String(index + 1).padStart(2, '0')} · {project.status}
        </span>
                {project.liveDeployed && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white/90 px-2.5 py-1 font-mono text-sm font-bold uppercase tracking-[0.08em] text-emerald-700 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live deployed
          </span>
        )}
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-2 py-1 font-mono text-sm font-medium uppercase tracking-[0.1em] text-ink/75 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
          {project.category[0]}
        </span>
        <span
          aria-hidden
          className="absolute -right-6 -top-6 h-24 w-24 rounded-full border"
          style={{ borderColor: `${project.accent}2e` }}
        />
        <span
          aria-hidden
          className="absolute -right-1 top-8 h-14 w-14 rounded-full border"
          style={{ borderColor: `${project.accent}1f` }}
        />
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="text-xl font-bold leading-snug tracking-[-0.02em] text-ink md:text-2xl">{project.title}</h3>
        <p className="mt-1.5 font-mono text-sm uppercase tracking-[0.07em] text-muted">{project.tagline}</p>
        <dl className="mt-4 space-y-3 text-base leading-relaxed">
          <div>
            <dt className="font-mono text-sm font-semibold uppercase tracking-[0.1em] text-muted">Problem</dt>
            <dd className="mt-1 text-muted">{project.problem ?? project.description}</dd>
          </div>
          <div>
            <dt className="font-mono text-sm font-semibold uppercase tracking-[0.1em] text-accent">Impact</dt>
            <dd className="mt-1 text-ink/90">{project.impact ?? project.tagline}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tech.map((tech) => (
            <TechTag key={tech}>{tech}</TechTag>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-2.5 pt-5">
          <button
            type="button"
            onClick={() => onSelectProject?.(project)}
            data-sound-hover
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            Inspect Architecture &amp; Code
            <ArrowUpRight className="h-4 w-4 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
          <div className="flex items-center gap-2">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN ↗"
                data-sound-hover
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:border-emerald-500"
              >
                <ExternalLink className="h-4 w-4" /> Open Live App
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={resolveLink(project.repo)}
              target="_blank"
              rel="noreferrer noopener"
              data-cursor="OPEN ↗"
              aria-label={`${project.repo ? 'Open repository' : 'Open GitHub profile'} for ${project.title}`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default function WorksShowcase({
  onSelectProject,
  skillFilter,
  onClearSkill,
  group: requestedGroup,
  onGroupChange,
}) {
  const [groupState, setGroupState] = useState('All')
  const [query, setQuery] = useState('')
  const group = requestedGroup ?? groupState

  const setGroup = (value) => {
    setGroupState(value)
    onGroupChange?.(value)
  }

  useEffect(() => {
    if (requestedGroup) setGroupState(requestedGroup)
  }, [requestedGroup])

  const projects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROJECTS.filter((project) => {
      if (project.featured !== true) return false
      const inSkill = skillFilter ? projectUsesSkill(project, skillFilter) : true
      const inGroup =
        !skillFilter && group !== 'All'
          ? group === 'Live Deployed'
            ? Boolean(project.liveDeployed)
            : project.groups?.includes(group)
          : true
      const inSearch =
        !q ||
        [project.title, project.tagline, project.description, ...project.tech, ...(project.groups ?? [])]
          .join(' ')
          .toLowerCase()
          .includes(q)
      return inSkill && inGroup && inSearch
    })
  }, [group, query, skillFilter])

  const resetAll = () => {
    setGroup('All')
    setQuery('')
    onClearSkill?.()
  }

  return (
    <section
      id="work"
      aria-labelledby="works-title"
      className="relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-28"
    >
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-sm">Selected work · Live systems</p>
          <SplitReveal
            as="h2"
            id="works-title"
            lines={['Work that runs in production']}
            className="mt-2 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl"
          />
          <p className="mt-3 max-w-[620px] text-base leading-relaxed text-muted">
            Two systems run live in production: DSSC Feedback Consolidator on Render and SK Management System on Vercel.
            The rest are shipped POS, inventory, billing, automation and game builds. Every card shows the problem, the
            impact, and the architecture behind it.
          </p>
        </div>
        <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted/85">
          {projects.length} of {PROJECTS.filter((project) => project.featured).length} systems
        </p>
      </div>

      <div className="card-surface p-4 sm:p-5 md:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Filter projects by category"
          >
            <SlidersHorizontal className="mr-1 hidden h-3.5 w-3.5 shrink-0 self-center text-muted/75 sm:block" />
            {PROJECT_GROUPS.map((item) => {
              const active = !skillFilter && group === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setGroup(item)
                    onClearSkill?.()
                  }}
                  aria-pressed={active}
                  className={`relative shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="works-group-pill"
                      className="absolute inset-0 rounded-full border border-line-strong bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)]"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    />
                  )}
                  <span className="relative">{item}</span>
                </button>
              )
            })}
          </div>

          <div className="relative shrink-0 lg:w-[260px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/85" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search systems, tech, problems…"
              aria-label="Search projects"
              className="w-full rounded-full border border-line bg-[#FAF7F1] py-2 pr-8 text-[15px] text-ink outline-none transition placeholder:text-muted/75 focus:border-accent/50 focus:bg-white"
              style={{ paddingLeft: '2.1rem' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full bg-pill text-muted transition hover:text-ink"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            )}
          </div>
        </div>

        {skillFilter && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[10px] border border-accent/25 bg-accent-soft px-3 py-2">
            <span className="font-mono text-sm uppercase tracking-[0.1em] text-accent">Skill filter</span>
            <span className="text-[15px] font-semibold text-ink">{skillFilter}</span>
            <span className="text-sm text-muted">
              · {projects.length} matching {projects.length === 1 ? 'system' : 'systems'}
            </span>
            <button
              type="button"
              onClick={onClearSkill}
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-accent/30 bg-white px-2 py-1 font-mono text-sm font-medium text-accent transition hover:border-accent"
            >
              <X className="h-2.5 w-2.5" /> Clear
            </button>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, index) => (
            <ScrollReveal key={project.id} delay={Math.min(index, 5) * 65} className="h-full">
              <ProjectCard project={project} index={index} onSelectProject={onSelectProject} />
            </ScrollReveal>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="mt-4 flex flex-col items-center justify-center rounded-[14px] border border-dashed border-line-strong bg-[#FAF7F1] px-5 py-12 text-center">
            <SearchX className="h-7 w-7 text-muted/65" strokeWidth={1.5} />
            <p className="mt-3 text-[16px] font-bold text-ink">No system matches that combination</p>
            <p className="mt-1 max-w-[320px] text-[15px] leading-relaxed text-muted">
              {skillFilter
                ? `${skillFilter} is in the toolbox, but no public case study is tagged with it yet. Clear the skill filter to see everything.`
                : 'Try a broader search term or a different category.'}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 rounded-full bg-ink px-3.5 py-2 text-[15px] font-semibold text-white transition hover:bg-ink-soft"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
      <NextSectionCue to="arcade" label="Arcade" />
    </section>
  )
}
