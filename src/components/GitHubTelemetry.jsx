import { ArrowUpRight, GitBranch, Github, Star, Users } from 'lucide-react'
import { LIVE_PROJECTS, PROFILE } from '../data/content.js'
import useGitHubTelemetry from '../hooks/useGitHubTelemetry.js'

export default function GitHubTelemetry() {
  const data = useGitHubTelemetry()

  const stats = [
    { label: 'Public repos', value: data.repos, icon: GitBranch },
    { label: 'Stars earned', value: data.stars, icon: Star },
    { label: 'Followers', value: data.followers, icon: Users },
    { label: 'Live systems', value: LIVE_PROJECTS.length, icon: Github },
  ]

  return (
    <section id="telemetry" aria-labelledby="telemetry-title" className="scroll-mt-28">
      <div className="card-surface flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-sm">GitHub &amp; engineering telemetry</p>
            <h2 id="telemetry-title" className="mt-1.5 text-xl font-bold tracking-[-0.025em] text-ink md:text-2xl">
              Open-source activity
            </h2>
          </div>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white/50 px-3 py-1.5 font-mono text-sm font-semibold text-ink transition hover:border-accent/60 hover:text-accent"
          >
            <Github className="h-4 w-4" /> {PROFILE.handle}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-[14px] border border-line bg-canvas px-3 py-2.5">
              <p className="flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.08em] text-muted">
                <Icon className="h-3.5 w-3.5 text-accent" /> {label}
              </p>
              <p className="mt-1 text-[26px] font-black leading-none tracking-[-0.03em] text-ink">
                {data.loading ? '—' : value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm uppercase tracking-[0.1em] text-muted">Recent languages</span>
          {data.languages.map((language) => (
            <span
              key={language}
              className="rounded-full border border-line bg-white/50 px-2.5 py-1 font-mono text-sm font-medium text-ink/90"
            >
              {language}
            </span>
          ))}
          <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.08em] text-muted/85">
            <span className={`h-1.5 w-1.5 rounded-full ${data.source === 'live' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {data.loading
              ? 'syncing…'
              : data.source === 'live'
                ? 'live GitHub API'
                : data.source === 'cache'
                  ? 'cached GitHub data'
                  : 'static fallback'}
          </span>
        </div>
      </div>
    </section>
  )
}
