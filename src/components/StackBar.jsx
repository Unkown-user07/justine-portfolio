import { STACK } from '../data/content.js'
import Marquee from './Marquee.jsx'
import { TechIcon } from './ui.jsx'

function StackPill({ name }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-[#FAF7F1] px-3.5 py-2 font-mono text-[14px] font-medium text-ink/80 transition-colors hover:border-accent/40 hover:bg-accent-soft">
      <TechIcon name={name} />
      {name}
    </span>
  )
}

export default function StackBar() {
  return (
    <section id="stack-marquee" aria-label="Tools and tech stack" className="scroll-mt-24">
      <div className="card-surface flex flex-col gap-4 overflow-hidden p-3 sm:flex-row sm:items-center">
        <div className="shrink-0 border-line px-2 sm:w-[164px] sm:border-r sm:pr-4">
          <p className="eyebrow text-[13px]">Daily drivers</p>
          <p className="mt-1 text-[16px] font-extrabold tracking-[-0.01em] text-ink">Tools I work with</p>
        </div>
        <Marquee speed={34} className="mask-fade-x min-w-0 flex-1" gapClass="gap-2" padClass="pr-2">
          {STACK.map((tool) => (
            <StackPill key={tool.key} name={tool.name} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}
