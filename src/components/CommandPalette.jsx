import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ClipboardCopy,
  Command,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Gamepad2,
  Search,
} from 'lucide-react'
import { PROFILE } from '../data/content.js'

const SECTION_ITEMS = [
  { id: 'home', label: 'Overview', hint: 'Hero and summary' },
  { id: 'work', label: 'Work', hint: 'Live systems and case studies' },
  { id: 'arcade', label: 'Arcade', hint: 'Three playable mini games' },
  { id: 'terminal', label: 'Terminal', hint: 'Interactive developer CLI' },
  { id: 'experience', label: 'Experience', hint: 'Work, study and EIM certification' },
  { id: 'stack', label: 'Tech Stack', hint: 'Skills and matching projects' },
  { id: 'contact', label: 'Contact', hint: 'Hiring details and copy buttons' },
]

export default function CommandPalette({ open, onClose, onNavigate, onOpenRecruiter, onPlayGame, onCopyEmail }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  // Escape closes the palette even if focus leaves the input.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const items = useMemo(() => {
    const sectionEntries = SECTION_ITEMS.map((section) => ({
      key: `nav-${section.id}`,
      label: section.label,
      hint: section.hint,
      group: 'Jump to section',
      icon: ArrowRight,
      keywords: `section scroll ${section.id}`,
      run: () => onNavigate(section.id),
    }))

    const liveEntries = [
      {
        key: 'live-dssc',
        label: 'DSSC Feedback Consolidator',
        hint: 'Open live app on Render',
        group: 'Live deployed apps',
        icon: ExternalLink,
        keywords: 'render dssc feedback campus live',
        run: () => window.open('https://dssc-feedback-consolidator.onrender.com/', '_blank', 'noopener,noreferrer'),
      },
      {
        key: 'live-sk',
        label: 'SK Management System',
        hint: 'Open live app on Vercel',
        group: 'Live deployed apps',
        icon: ExternalLink,
        keywords: 'vercel sk youth governance budget live',
        run: () => window.open('https://sk-management-system.vercel.app/', '_blank', 'noopener,noreferrer'),
      },
    ]

    const gameEntries = [
      { id: 'gridguard', label: 'GridGuard' },
      { id: 'kopi', label: 'Kopi Rush' },
      { id: 'firewall', label: 'Firewall Defense' },
    ].map((game) => ({
      key: `game-${game.id}`,
      label: `Play ${game.label}`,
      hint: 'Load the game in the arcade',
      group: 'Arcade games',
      icon: Gamepad2,
      keywords: `game arcade play ${game.label}`,
      run: () => onPlayGame(game.id),
    }))

    const actionEntries = [
      {
        key: 'ats',
        label: 'Open ATS Recruiter View',
        hint: 'Plain, parseable resume',
        group: 'Actions',
        icon: FileText,
        keywords: 'resume recruiter ats cv print',
        run: () => onOpenRecruiter(),
      },
      {
        key: 'resume',
        label: 'Download PDF resume',
        hint: PROFILE.resumeName,
        group: 'Actions',
        icon: Download,
        keywords: 'resume pdf download cv',
        run: () => {
          const link = document.createElement('a')
          link.href = PROFILE.resume
          link.download = PROFILE.resumeName
          link.click()
        },
      },
      {
        key: 'copy-email',
        label: 'Copy email address',
        hint: PROFILE.emailAddress,
        group: 'Actions',
        icon: ClipboardCopy,
        keywords: 'copy email contact mail hire',
        run: () => onCopyEmail(),
      },
      {
        key: 'github',
        label: 'Open GitHub profile',
        hint: PROFILE.handle,
        group: 'Actions',
        icon: FolderGit2,
        keywords: 'github code repos',
        run: () => window.open(PROFILE.github, '_blank', 'noopener,noreferrer'),
      },
    ]

    return [...sectionEntries, ...liveEntries, ...gameEntries, ...actionEntries]
  }, [onCopyEmail, onNavigate, onOpenRecruiter, onPlayGame])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => `${item.label} ${item.hint} ${item.keywords}`.toLowerCase().includes(q))
  }, [items, query])

  const choose = (item) => {
    onClose()
    item.run()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setCursor((current) => (filtered.length ? (current + 1) % filtered.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setCursor((current) => (filtered.length ? (current - 1 + filtered.length) % filtered.length : 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (filtered[cursor]) choose(filtered[cursor])
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="palette-panel"
          className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[10vh] sm:pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <button
            type="button"
            aria-label="Close command palette"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-ink/35 backdrop-blur-[4px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.995 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            onKeyDown={handleKeyDown}
            className="relative w-full max-w-[580px] overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(24,24,27,0.55)]"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setCursor(0)
                }}
                placeholder="Jump to a section, open a live app, launch a game…"
                aria-label="Search commands"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/60"
              />
              <span className="hidden items-center gap-1 rounded-md border border-line bg-canvas px-1.5 py-1 font-mono text-[12px] text-muted sm:inline-flex">
                Esc
              </span>
            </div>

            <div className="max-h-[56vh] overflow-y-auto overscroll-contain p-2">
              {filtered.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <p className="text-[15px] font-semibold text-ink">No command matches “{query}”</p>
                  <p className="mt-1 text-[14px] text-muted">Try “live”, “arcade”, “resume” or “project”.</p>
                </div>
              ) : (
                filtered.map((item, index) => {
                  const previous = filtered[index - 1]
                  const showGroup = !previous || previous.group !== item.group
                  const Icon = item.icon
                  return (
                    <div key={item.key}>
                      {showGroup && (
                        <p className="px-2.5 pb-1 pt-2.5 font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-muted/60">
                          {item.group}
                        </p>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setCursor(index)}
                        onClick={() => choose(item)}
                        className={`flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2.5 text-left transition-colors ${
                          cursor === index ? 'bg-accent-soft text-ink' : 'text-muted hover:bg-canvas'
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${cursor === index ? 'text-accent' : 'text-muted/70'}`} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-ink">{item.label}</span>
                          <span className="block truncate text-[13px]">{item.hint}</span>
                        </span>
                        {cursor === index && <span className="font-mono text-[12px] text-muted/60">Enter</span>}
                      </button>
                    </div>
                  )
                })
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas px-4 py-2.5 font-mono text-[12px] text-muted/70">
              <span className="inline-flex items-center gap-1.5">
                <Command className="h-3.5 w-3.5" /> K to open anywhere
              </span>
              <span>↑ ↓ to move · Enter to run</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
