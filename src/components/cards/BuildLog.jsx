import { MessagesSquare } from 'lucide-react'
import { BUILD_LOG } from '../../data/content.js'
import { BentoCard, SectionHeader, TechTag } from '../ui.jsx'
import Marquee from '../Marquee.jsx'

function LogItem({ item }) {
  return (
    <article className="w-full rounded-[12px] border border-line bg-[#FAF7F1] p-3 transition-colors hover:border-line-strong hover:bg-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.color}`} />
          <h4 className="truncate text-[11.5px] font-bold tracking-[-0.01em] text-ink">{item.title}</h4>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-white px-1.5 py-[1px] font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
          {item.when}
        </span>
      </div>
      <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">{item.description}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {item.tags.map((tag) => (
          <TechTag key={tag}>{tag}</TechTag>
        ))}
      </div>
    </article>
  )
}

export default function BuildLog({ className = '' }) {
  return (
    <BentoCard className={`min-h-[320px] overflow-hidden ${className}`}>
      <SectionHeader
        icon={MessagesSquare}
        title="Build log & highlights"
        subtitle="Recent milestones and shipped systems"
        action={
          <span className="hidden shrink-0 items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/60 sm:inline-flex">
            <span className="h-1 w-1 animate-pulse rounded-full bg-accent" />
            Live feed
          </span>
        }
      />

      <div className="mask-fade-y relative mt-3.5 h-[238px] overflow-hidden">
        <Marquee axis="y" speed={22} gapClass="gap-2" padClass="pb-2">
          {BUILD_LOG.map((item) => (
            <LogItem key={item.title} item={item} />
          ))}
        </Marquee>
      </div>
    </BentoCard>
  )
}
