const ITEMS = [
  { id: 'home', label: 'Hero' },
  { id: 'work', label: 'Work' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'contact', label: 'Contact' },
]

/** Floating right-edge scroll-spy rail, desktop only. */
export default function SectionRail({ active, onNavigate }) {
  return (
    <nav
      aria-label="Section shortcuts"
      className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-1.5 lg:flex xl:right-5"
    >
      {ITEMS.map((item) => {
        const isActive = active === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate?.(item.id)}
            aria-label={`Jump to ${item.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group relative flex h-6 items-center justify-end pl-3 pr-1"
          >
            <span
              className={`pointer-events-none absolute right-8 translate-x-1.5 whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] opacity-0 shadow-sm transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                isActive ? 'text-accent' : 'text-ink'
              }`}
            >
              {item.label}
            </span>
            <span
              aria-hidden
              className={`block h-1.5 w-1.5 origin-right rounded-full transition-[transform,background-color,box-shadow] duration-300 ${
                isActive
                  ? 'scale-x-[3.2] bg-accent shadow-[0_0_12px_rgba(249,115,22,0.85)]'
                  : 'bg-muted/40 group-hover:bg-ink/70'
              }`}
            />
          </button>
        )
      })}
    </nav>
  )
}
