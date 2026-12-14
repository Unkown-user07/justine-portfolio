import { motion, useReducedMotion } from 'framer-motion'
import { Github, Star } from 'lucide-react'
import { CONTRIBUTIONS, PROFILE, PROJECTS, REPOS, resolveLink } from '../../data/content.js'
import useGitHubData from '../../hooks/useGitHubData.js'
import { BentoCard, SectionHeader } from '../ui.jsx'
import Marquee from '../Marquee.jsx'

const LEVELS = ['#EDEAE3', '#9BE9A8', '#40C463', '#30A14E', '#216E39']

function splitRows(items) {
  if (!items.length) return [[], []]
  const half = Math.ceil(items.length / 2)
  const first = items.slice(0, half)
  const second = items.slice(half)
  const pad = (row) => (row.length >= 3 ? row : [...row, ...items].slice(0, 3))
  return [pad(first), pad(second.length ? second : first.slice(0, 3))]
}

function RepoPill({ repo, onOpen }) {
  const className =
    'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-[#FAF7F1] px-2.5 py-[6px] font-mono text-[13.5px] text-ink/75 transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-ink'
  const content = (
    <>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: repo.color }} aria-hidden />
      {repo.name}
      <span className="text-muted/50">•</span>
      <span className="text-muted">{repo.lang}</span>
    </>
  )

  if (onOpen) {
    return (
      <button type="button" onClick={onOpen} className={className} title={`Open the ${repo.name} case study`}>
        {content}
      </button>
    )
  }

  return (
    <a
      href={resolveLink(repo.url)}
      target="_blank"
      rel="noreferrer noopener"
      className={className}
      title={`Open ${repo.name} on GitHub`}
    >
      {content}
    </a>
  )
}

export default function GitHubCard({ className = '', onSelectProject }) {
  const reduce = useReducedMotion()
  const { profile, repos, source, status } = useGitHubData()

  const tickerRepos = repos.length ? repos : REPOS
  const [rowOne, rowTwo] = splitRows(tickerRepos)
  const followers = profile.followers ?? PROFILE.stats.followers
  const repoCount = profile.repoCount ?? PROFILE.stats.repos
  const sourceLabel = status === 'loading' ? 'syncing' : source === 'live' ? 'live' : 'cached'

  return (
    <BentoCard sectionId="github" className={`min-h-[300px] ${className}`}>
      <SectionHeader
        icon={Github}
        title="GitHub & repos"
        subtitle={`${repoCount} repositories • ${followers} follower${followers === 1 ? '' : 's'}`}
        action={
          <a
            href={profile.url || PROFILE.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`${PROFILE.handle} on GitHub`}
            title={`${PROFILE.handle} on GitHub`}
            className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-white text-muted transition hover:border-accent/50 hover:text-accent"
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt=""
                width="24"
                height="24"
                loading="lazy"
                className="h-6 w-6 object-cover"
              />
            ) : (
              <Github className="h-3 w-3" />
            )}
          </a>
        }
      />

      <div className="mt-4 rounded-[12px] border border-line bg-[#FCFAF6] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[13px] uppercase tracking-[0.12em] text-muted/80">Contribution activity</p>
          <span className="inline-flex items-center gap-1 font-mono text-[13px] text-muted/70">
            <Star className="h-2.5 w-2.5 text-accent" />
            {PROFILE.stats.contributions}+ this year
          </span>
        </div>

        <div
          role="img"
          aria-label={`Contribution heatmap for the last 20 weeks, ${PROFILE.stats.contributions} contributions this year`}
          className="mt-2.5 flex flex-col gap-[3px]"
        >
          {CONTRIBUTIONS.map((week, row) => (
            <div key={row} className="flex gap-[3px]" aria-hidden>
              {week.map((level, col) => (
                <motion.span
                  key={col}
                  initial={reduce ? undefined : { opacity: 0, scale: 0.4 }}
                  whileInView={reduce ? undefined : { opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(0.6, col * 0.022 + row * 0.03),
                    ease: 'easeOut',
                  }}
                  className="h-[7px] flex-1 rounded-[1.5px]"
                  style={{ backgroundColor: LEVELS[level] }}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-mono text-[12.5px] text-muted/60">
            <span
              className={`h-1.5 w-1.5 rounded-full ${source === 'live' ? 'bg-emerald-500' : 'bg-line-strong'}`}
              aria-hidden
            />
            {sourceLabel}
            <span className="text-muted/40">·</span>
            last 20 weeks
          </p>
          <div className="flex items-center gap-1">
            <span className="font-mono text-[12.5px] text-muted/60">Less</span>
            {LEVELS.map((color) => (
              <span key={color} className="h-[7px] w-[7px] rounded-[1.5px]" style={{ backgroundColor: color }} />
            ))}
            <span className="font-mono text-[12.5px] text-muted/60">More</span>
          </div>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-3 overflow-hidden rounded-[10px] border border-line bg-white/70">
        {[
          { label: 'Repos', value: repoCount },
          { label: 'Followers', value: followers },
          { label: 'Following', value: profile.following ?? 0 },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className={`px-2 py-2 text-center ${index > 0 ? 'border-l border-line' : ''}`}
          >
            <p className="text-[16px] font-bold leading-none tracking-[-0.02em] text-ink">{stat.value}</p>
            <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.1em] text-muted/70">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto space-y-1.5 pt-3">
        {[rowOne, rowTwo].map((row, rowIndex) => (
          <Marquee
            key={rowIndex}
            speed={rowIndex === 0 ? 24 : 20}
            reverse={rowIndex === 1}
            className="mask-fade-x"
            gapClass="gap-1.5"
            padClass="pr-1.5"
          >
            {row.map((repo, index) => {
              const project = PROJECTS.find(
                (item) => item.repoName && item.repoName.toLowerCase() === repo.name.toLowerCase(),
              )
              return (
                <RepoPill
                  key={`${repo.name}-${index}`}
                  repo={repo}
                  onOpen={project && onSelectProject ? () => onSelectProject(project) : undefined}
                />
              )
            })}
          </Marquee>
        ))}
      </div>
    </BentoCard>
  )
}
