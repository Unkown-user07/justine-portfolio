import { ArrowDown } from 'lucide-react'

/** Minimal deck-style cue that steps to the next major section. */
export default function NextSectionCue({ to, label, onClick }) {
  const go = () => {
    if (onClick) {
      onClick()
      return
    }
    const element = document.getElementById(to)
    if (!element) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }

  return (
    <button
      type="button"
      onClick={go}
      aria-label={`Go to next section: ${label}`}
      className="group absolute bottom-5 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white/70 px-4 py-2 font-mono text-sm font-semibold uppercase tracking-[0.1em] text-muted shadow-[0_12px_30px_-18px_rgba(15,23,42,0.55)] backdrop-blur transition-colors hover:border-accent/60 hover:text-accent"
    >
      <ArrowDown className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-y-0.5" />
      Next: {label}
    </button>
  )
}
