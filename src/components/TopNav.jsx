import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Command, FileText, Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { PROFILE } from '../data/content.js'
import { useUiAudio } from '../hooks/useUiAudio.js'

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'ats', label: 'ATS CV' },
  { id: 'contact', label: 'Contact' },
]

export default function TopNav({
  active,
  onNavigate,
  onOpenPalette,
  onOpenAts,
  theme,
  onToggleTheme,
  onOpenContact,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()
  const { enabled: soundOn, toggle: toggleSound } = useUiAudio()

  // Frosted opaque bar + hairline border once the page starts scrolling.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 8)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  // Escape closes the mobile navigation drawer.
  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const go = (item) => {
    setMobileOpen(false)
    if (item.id === 'ats') onOpenAts()
    else onNavigate(item.id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-[background-color,border-color,box-shadow] duration-300 sm:px-5 sm:pt-4 ${
        scrolled
          ? 'border-b border-line bg-canvas/90 shadow-[0_10px_30px_-26px_rgba(0,0,0,0.55)] backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
    >
      <div className="glass-panel mx-auto flex max-w-[1240px] items-center gap-2 rounded-full px-2.5 py-2 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.65)] sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          data-sound-hover
          className="group flex shrink-0 items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-1"
          aria-label={`${PROFILE.shortName} — back to top`}
        >
          <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-accent font-mono text-[17px] font-black text-white shadow-[0_8px_20px_-8px_rgba(249,115,22,0.9)] transition-transform duration-300 group-hover:-rotate-6">
            JA
          </span>
          <span className="leading-none">
            <span className="block text-[17px] font-extrabold tracking-[-0.03em] text-ink">Justine.dev</span>
            <span className="mt-1 hidden font-mono text-sm uppercase tracking-[0.12em] text-muted sm:block">
              Full-stack · solar
            </span>
          </span>
        </button>

        <nav aria-label="Primary" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {LINKS.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative rounded-full px-3 py-2 font-mono text-sm font-semibold uppercase tracking-[0.09em] transition-colors ${
                      isActive ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="topnav-active"
                        className="absolute inset-0 rounded-full bg-accent-soft ring-1 ring-accent/30"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            data-sound-hover
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/60 px-2.5 font-mono text-sm font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
            aria-label="Open command palette"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">K</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            data-sound-hover
            aria-label={soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on'}
            aria-pressed={soundOn}
            title={soundOn ? 'Ambient sound on' : 'Ambient sound off'}
            className={`relative grid h-9 w-9 place-items-center rounded-full border transition ${
              soundOn
                ? 'border-accent/60 bg-accent-soft text-accent'
                : 'border-line bg-white/60 text-ink hover:border-accent/50 hover:text-accent'
            }`}
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            data-sound-hover
            aria-label={theme === 'dark' ? 'Switch to warm cream theme' : 'Switch to dark studio theme'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Warm cream theme' : 'Dark studio theme'}
            className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-line bg-white/60 text-ink transition hover:border-accent/50 hover:text-accent"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -80, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 80, scale: 0.6 }}
                transition={{ duration: 0.22 }}
                className="grid place-items-center"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            data-sound-hover
            className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(249,115,22,0.95)] transition hover:bg-[#D97706] sm:inline-flex"
          >
            Hire Me <ArrowUpRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white/60 text-ink transition hover:border-accent/50 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass-panel mx-auto mt-2 grid max-w-[1240px] gap-1 rounded-[22px] p-2.5 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.65)] lg:hidden"
          >
            {LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item)}
                className="flex items-center justify-between rounded-[12px] px-3.5 py-3 text-left text-[15px] font-semibold text-ink transition hover:bg-accent-soft"
              >
                <span className="font-mono text-sm uppercase tracking-[0.1em]">{item.label}</span>
                {item.id === 'ats' ? (
                  <FileText className="h-4 w-4 text-accent" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-muted/85" />
                )}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenContact()
              }}
              className="mt-1 flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-3 text-[15px] font-bold text-white"
            >
              Hire Me <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
