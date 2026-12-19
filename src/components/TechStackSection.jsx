import { ArrowRight, ArrowUpRight, Wrench } from 'lucide-react'
import { PROJECTS, STACK, STACK_GROUPS } from '../data/content.js'
import { projectsForSkill } from '../lib/skills.js'
import ScrollReveal from './ScrollReveal.jsx'
import NextSectionCue from './NextSectionCue.jsx'
import SplitReveal from './SplitReveal.jsx'
import { TechIcon } from './ui.jsx'

export default function TechStackSection({
  selectedSkill,
  onSelectSkill,
  onSelectProject,
  onViewProjects,
  onViewTimeline,
}) {
  const skill = STACK.find((item) => item.name === selectedSkill) ?? null
  const matches = skill ? projectsForSkill(PROJECTS.filter((project) => project.featured), skill.name) : []
  const isFieldSkill = Boolean(skill && /pec|wiring|solar|electrical|diagnostic/i.test(skill.name))

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-24"
    >
      <div className="mb-4">
        <p className="eyebrow text-sm">Toolbox</p>
        <SplitReveal
          as="h2"
          id="stack-title"
          lines={['Pick a tool, see the proof']}
          className="mt-2 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl"
        />
        <p className="mt-3 max-w-[640px] text-base leading-relaxed text-muted">
          Skills sit in four ATS-aligned groups. Tap any skill for how I use it in practice. Software skills highlight
          the shipped systems that use them; PEC, solar and diagnostics jump to the field work.
        </p>
      </div>

      <div className="card-surface grid gap-3 p-3.5 sm:p-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="px-1 font-mono text-sm uppercase tracking-[0.13em] text-muted/80">
            {STACK.length} skills in {STACK_GROUPS.length} groups · click to inspect
          </p>
          <div className="mt-2.5 space-y-3">
            {STACK_GROUPS.map((group, index) => (
              <ScrollReveal key={group} delay={Math.min(index, 4) * 70}>
                <div role="group" aria-label={group}>
                  <p className="px-1 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-muted/85">
                    {group}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {STACK.filter((entry) => entry.group === group).map((item) => {
                      const active = selectedSkill === item.name
                      return (
                        <button
                          key={item.name}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectSkill(active ? null : item.name)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-sm font-medium transition-all duration-200 ${
                            active
                              ? 'border-ink bg-ink text-white shadow-[0_6px_16px_-10px_rgba(24,24,27,0.8)]'
                              : 'border-line bg-[#FAF7F1] text-ink/85 hover:border-accent/45 hover:bg-accent-soft hover:text-ink'
                          }`}
                        >
                          <TechIcon name={item.name} />
                          {item.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.08em] text-muted/75">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Software
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.08em] text-muted/75">
              <Wrench className="h-2.5 w-2.5 text-amber-500" /> Field &amp; hardware
            </span>
            <span className="ml-auto font-mono text-sm text-muted/65">EIM certified · 2024</span>
          </div>
        </div>

        <div className="flex min-h-[190px] flex-col rounded-[14px] border border-line bg-[#FAF7F1] p-3.5">
          {skill ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-white">
                    <TechIcon name={skill.name} />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold leading-tight tracking-[-0.01em] text-ink md:text-2xl">{skill.name}</h3>
                    <p className="font-mono text-sm uppercase tracking-[0.09em] text-accent">{skill.level}</p>
                    <p className="mt-0.5 font-mono text-sm uppercase tracking-[0.08em] text-muted/85">
                      {skill.group}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSkill(null)}
                  aria-label="Clear selected skill"
                  className="font-mono text-sm uppercase tracking-[0.06em] text-muted/75 transition hover:text-ink"
                >
                  Clear
                </button>
              </div>

              <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{skill.useCase}</p>

              <div className="mt-3 border-t border-line pt-2.5">
                <p className="font-mono text-sm uppercase tracking-[0.1em] text-muted/80">
                  {isFieldSkill ? 'Field record' : `${matches.length} matching system${matches.length === 1 ? '' : 's'}`}
                </p>

                {isFieldSkill ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted/90">
                    Contract solar and electrical work across San Vicente, Matanao, Davao del Sur — see the duties in the experience timeline.
                  </p>
                ) : matches.length > 0 ? (
                  <ul className="mt-1.5 space-y-1">
                    {matches.slice(0, 3).map((project) => (
                      <li key={project.id}>
                        <button
                          type="button"
                          onClick={() => onSelectProject?.(project)}
                          className="group flex w-full items-center justify-between gap-2 rounded-[8px] px-1.5 py-1 text-left transition hover:bg-white"
                        >
                          <span className="truncate text-sm font-semibold text-ink/90 group-hover:text-accent">
                            {project.title}
                          </span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 text-muted/65 group-hover:text-accent" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted/90">
                    Not tagged on a public case study yet — ask me where it fits in the stack.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={isFieldSkill ? onViewTimeline : onViewProjects}
                className="group mt-auto flex items-center justify-between gap-2 pt-3 font-mono text-sm font-semibold text-accent transition hover:text-ink"
              >
                {isFieldSkill ? 'See the timeline' : 'Filter selected works'}
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </button>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-dashed border-line-strong bg-white">
                <Wrench className="h-4 w-4 text-muted/65" />
              </span>
              <p className="mt-2.5 text-[15px] font-bold text-ink">Select a skill</p>
              <p className="mt-1 max-w-[220px] text-sm leading-relaxed text-muted/85">
                Proficiency, real use-cases and the projects where it shipped will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
      <NextSectionCue to="terminal" label="Terminal" />
    </section>
  )
}
