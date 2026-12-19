import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  CircuitBoard,
  Coffee,
  Gamepad2,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react'
import useArcadeAudio from '../hooks/useArcadeAudio.js'
import useHighScore from '../hooks/useHighScore.js'
import useBodyLock from '../hooks/useBodyLock.js'
import NextSectionCue from './NextSectionCue.jsx'
import SplitReveal from './SplitReveal.jsx'

// Heavy canvas games load on demand so the first paint stays light.
const GridGuard = lazy(() => import('./arcade/GridGuard.jsx'))
const KopiRush = lazy(() => import('./arcade/KopiRush.jsx'))
const FirewallDefense = lazy(() => import('./arcade/FirewallDefense.jsx'))

const GAMES = [
  {
    id: 'gridguard',
    label: 'GridGuard',
    short: 'Solar & circuit puzzle',
    icon: CircuitBoard,
    highScoreKey: 'gridguard',
    howTo: [
      { keys: 'Click', text: 'Toggle a breaker' },
      { keys: 'Energize', text: 'Route the power' },
      { keys: 'Weather', text: 'Watch PV output & battery' },
      { keys: 'No trips', text: 'Earn 3 stars' },
    ],
  },
  {
    id: 'kopi',
    label: 'Kopi Rush',
    short: 'POS speed challenge',
    icon: Coffee,
    highScoreKey: 'kopi',
    howTo: [
      { keys: '1–6', text: 'Serve matching item' },
      { keys: 'R', text: 'Restock low items' },
      { keys: 'Tap', text: 'Big menu cards on mobile' },
      { keys: '5 streak', text: '2x Fever Rush + tips' },
    ],
  },
  {
    id: 'firewall',
    label: 'Firewall',
    short: 'Canvas cyber-arcade',
    icon: ShieldCheck,
    highScoreKey: 'firewall',
    howTo: [
      { keys: '1–4', text: 'Neutralize threat type' },
      { keys: 'Q / E', text: 'EMP freeze · Auto-patch shield' },
      { keys: 'Tap', text: 'Click a falling threat' },
      { keys: 'Boss', text: 'Every 3 waves' },
    ],
  },
]

const DIFFICULTIES = [
  { id: 'chill', label: 'Chill', hint: 'More time, slower threats' },
  { id: 'standard', label: 'Standard', hint: 'The intended balance' },
  { id: 'pro', label: 'Pro', hint: 'Tight timers, fast threats' },
]

const DIFFICULTY_KEY = 'arcade.difficulty'

function readDifficulty() {
  try {
    const saved = window.localStorage.getItem(DIFFICULTY_KEY)
    return DIFFICULTIES.some((entry) => entry.id === saved) ? saved : 'standard'
  } catch {
    return 'standard'
  }
}

function formatLastPlayed(timestamp) {
  if (!timestamp) return 'Not played yet'
  const diff = Date.now() - timestamp
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return new Date(timestamp).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
}

function GameLoading({ label }) {
  return (
    <div className="flex h-[360px] flex-col items-center justify-center gap-2 text-muted">
      <Loader2 className="h-5 w-5 animate-spin text-accent motion-reduce:animate-none" aria-hidden />
      <p role="status" className="font-mono text-sm uppercase tracking-[0.1em]">
        Loading {label}…
      </p>
    </div>
  )
}

export default function Arcade({ requestedGame, onGameHandled }) {
  const [tab, setTab] = useState('gridguard')
  const [resetKey, setResetKey] = useState(0)
  const [difficulty, setDifficulty] = useState(readDifficulty)
  const [paused, setPaused] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [celebrate, setCelebrate] = useState(null)
  const sectionRef = useRef(null)
  const celebrateTimer = useRef(null)
  const reduce = useReducedMotion()
  const audio = useArcadeAudio()

  useBodyLock(expanded)

  useEffect(() => {
    if (!requestedGame) return
    if (GAMES.some((game) => game.id === requestedGame)) {
      setTab(requestedGame)
      setResetKey((key) => key + 1)
      setPaused(false)
    }
    onGameHandled?.()
  }, [requestedGame, onGameHandled])

  useEffect(() => () => window.clearTimeout(celebrateTimer.current), [])

  const changeDifficulty = (next) => {
    if (next === difficulty) return
    setDifficulty(next)
    try {
      window.localStorage.setItem(DIFFICULTY_KEY, next)
    } catch {
      /* ignore unavailable storage */
    }
    audio.play('click')
  }

  // Pause toggle: P anywhere (outside inputs/dialogs), Space while the arcade is on screen.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      const activeEl = document.activeElement
      const tag = activeEl?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return
      if (document.querySelector('[role="dialog"]')) return
      const key = event.key.toLowerCase()
      if (key === 'p') {
        event.preventDefault()
        setPaused((value) => !value)
        return
      }
      if (event.code === 'Space' || event.key === ' ') {
        if (activeEl && activeEl !== document.body && activeEl.closest('button, a, [role="tab"], [role="button"]')) return
        const section = sectionRef.current
        if (!section) return
        const rect = section.getBoundingClientRect()
        const inView = rect.top < window.innerHeight && rect.bottom > 0
        if (!inView) return
        event.preventDefault()
        setPaused((value) => !value)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Escape leaves the expanded view.
  useEffect(() => {
    if (!expanded) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setExpanded(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [expanded])

  const [gridBest, submitGrid, gridStats] = useHighScore('gridguard')
  const [kopiBest, submitKopi, kopiStats] = useHighScore('kopi')
  const [firewallBest, submitFirewall, firewallStats] = useHighScore('firewall')

  const recordScore = useCallback((gameId, submit, score) => {
    const isNewBest = submit(score)
    if (isNewBest) {
      setCelebrate({ id: Date.now(), gameId, score: Math.round(score) })
      window.clearTimeout(celebrateTimer.current)
      celebrateTimer.current = window.setTimeout(() => setCelebrate(null), 2800)
    }
    return isNewBest
  }, [])

  const onGridScore = useCallback((score) => recordScore('gridguard', submitGrid, score), [recordScore, submitGrid])
  const onKopiScore = useCallback((score) => recordScore('kopi', submitKopi, score), [recordScore, submitKopi])
  const onFirewallScore = useCallback(
    (score) => recordScore('firewall', submitFirewall, score),
    [recordScore, submitFirewall],
  )

  const bestByGame = { gridguard: gridBest, kopi: kopiBest, firewall: firewallBest }
  const statsByGame = { gridguard: gridStats, kopi: kopiStats, firewall: firewallStats }
  const active = GAMES.find((game) => game.id === tab) ?? GAMES[0]
  const activeBest = bestByGame[active.id]
  const activeStats = statsByGame[active.id]

  const resetActive = () => {
    setResetKey((key) => key + 1)
    setPaused(false)
    audio.play('click')
  }

  const switchTab = (gameId) => {
    setTab(gameId)
    setPaused(false)
    setCelebrate(null)
    audio.play('click')
  }

  const sectionClass = expanded
    ? 'fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-canvas p-2 sm:p-5'
    : 'relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-24'

  return (
    <section
      ref={sectionRef}
      id="arcade"
      aria-labelledby="arcade-title"
      data-cursor={expanded ? undefined : 'PLAY'}
      className={sectionClass}
    >
      <div className={expanded ? 'mx-auto w-full max-w-[1200px]' : ''}>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-sm">Interactive arcade &amp; simulation lab</p>
            <SplitReveal
              as="h2"
              id="arcade-title"
              lines={['Systems you can play with']}
              className="mt-2 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl"
            />
            <p className="mt-3 max-w-[680px] text-base leading-relaxed text-muted">
              Three small builds pulled from the same work: solar load routing, a cafe POS rush, and a canvas defense
              game. Real interactions, synthesized sound, no external assets.
            </p>
          </div>
          <p className="hidden shrink-0 items-center gap-1.5 font-mono text-sm uppercase tracking-[0.1em] text-muted/75 sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Playable · keyboard + touch
          </p>
        </div>

        <div className="card-surface overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line bg-[#FCFAF6] px-3 py-3 sm:px-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Arcade games"
                className="flex w-full gap-1 overflow-x-auto rounded-full border border-line bg-white p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:w-auto"
              >
                {GAMES.map((game) => {
                  const Icon = game.icon
                  const selected = tab === game.id
                  return (
                    <button
                      key={game.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`arcade-panel-${game.id}`}
                      id={`arcade-tab-${game.id}`}
                      onClick={() => switchTab(game.id)}
                      title={game.label === 'Firewall' ? 'Firewall Defense' : game.label}
                      className={`relative flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
                        selected ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="arcade-tab-pill"
                          className="absolute inset-0 rounded-full bg-ink shadow-[0_6px_16px_-10px_rgba(20,30,48,0.8)]"
                          transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                        />
                      )}
                      <Icon className={`relative h-3.5 w-3.5 ${selected ? 'text-accent' : ''}`} />
                      <span className={`relative ${selected ? 'text-white' : ''}`}>{game.label}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-sm font-semibold text-amber-800"
                  title={`Best ${active.label} score on this device`}
                >
                  <Trophy className="h-3 w-3 text-amber-500" />
                  High score
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-sm tabular-nums">{activeBest}</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setPaused((value) => !value)
                    audio.play('click')
                  }}
                  aria-pressed={paused}
                  aria-label={paused ? 'Resume arcade' : 'Pause arcade'}
                  title={paused ? 'Resume (P or Space)' : 'Pause (P or Space)'}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-sm font-semibold uppercase tracking-[0.05em] transition ${
                    paused
                      ? 'border-accent/40 bg-accent-soft text-accent'
                      : 'border-line bg-white text-muted hover:border-ink/25 hover:text-ink'
                  }`}
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
                  <kbd className="hidden rounded border border-current/20 px-1 text-xs md:inline">P</kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExpanded((value) => !value)
                    audio.play('click')
                  }}
                  aria-pressed={expanded}
                  aria-label={expanded ? 'Exit expanded arcade view' : 'Open expanded arcade view'}
                  title={expanded ? 'Exit fullscreen view (Esc)' : 'Fullscreen view'}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-2.5 font-mono text-sm font-semibold uppercase tracking-[0.05em] text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{expanded ? 'Exit' : 'Expand'}</span>
                </button>

                <button
                  type="button"
                  onClick={resetActive}
                  aria-label={`Reset ${active.label}`}
                  title={`Reset ${active.label}`}
                  className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={audio.toggleMuted}
                  aria-pressed={audio.muted}
                  aria-label={audio.muted ? 'Unmute arcade sound' : 'Mute arcade sound'}
                  title={audio.muted ? 'Unmute arcade sound' : 'Mute arcade sound'}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-sm font-semibold uppercase tracking-[0.05em] transition ${
                    audio.muted
                      ? 'border-line bg-white text-muted/85 hover:text-ink'
                      : 'border-accent/30 bg-accent-soft text-accent'
                  }`}
                >
                  {audio.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {audio.muted ? 'Muted' : 'Sound'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Difficulty"
                className="inline-flex items-center gap-0.5 rounded-full border border-line bg-white p-0.5"
              >
                <span className="px-2 font-mono text-sm font-semibold uppercase tracking-[0.1em] text-muted/80">
                  Difficulty
                </span>
                {DIFFICULTIES.map((entry) => {
                  const selected = difficulty === entry.id
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => changeDifficulty(entry.id)}
                      aria-pressed={selected}
                      title={entry.hint}
                      className={`rounded-full px-2.5 py-1 font-mono text-sm font-semibold uppercase tracking-[0.05em] transition-colors ${
                        selected ? 'bg-ink text-white' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {entry.label}
                    </button>
                  )
                })}
              </div>

              <p className="font-mono text-sm uppercase tracking-[0.08em] text-muted/80">
                Last played: <span className="text-ink/80">{formatLastPlayed(activeStats.lastPlayed)}</span>
                <span aria-hidden> · </span>
                {activeStats.plays || 0} {activeStats.plays === 1 ? 'run' : 'runs'}
              </p>
            </div>
          </div>

          <div className="relative p-3 sm:p-5">
            {/* How to play legend chip bar */}
            <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-[12px] border border-line bg-[#FCFAF6] px-2.5 py-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent">
                <Gamepad2 className="h-3.5 w-3.5" /> How to play
              </span>
              {active.howTo.map((item) => (
                <span
                  key={`${item.keys}-${item.text}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2 py-1 text-sm leading-none text-muted"
                >
                  <kbd className="rounded bg-ink px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-white">
                    {item.keys}
                  </kbd>
                  {item.text}
                </span>
              ))}
            </div>

            <div key={`${tab}-${resetKey}`} id={`arcade-panel-${tab}`} role="tabpanel" aria-labelledby={`arcade-tab-${tab}`}>
              <Suspense fallback={<GameLoading label={active.label} />}>
                {tab === 'gridguard' && (
                  <GridGuard
                    audio={audio}
                    onHighScore={onGridScore}
                    paused={paused}
                    difficulty={difficulty}
                  />
                )}
                {tab === 'kopi' && (
                  <KopiRush
                    audio={audio}
                    onHighScore={onKopiScore}
                    best={kopiBest}
                    paused={paused}
                    difficulty={difficulty}
                  />
                )}
                {tab === 'firewall' && (
                  <FirewallDefense
                    audio={audio}
                    onHighScore={onFirewallScore}
                    best={firewallBest}
                    paused={paused}
                    difficulty={difficulty}
                  />
                )}
              </Suspense>
            </div>

            <AnimatePresence>
              {paused && (
                <motion.div
                  key="arcade-paused"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 rounded-b-[20px] bg-canvas/85 p-4 text-center backdrop-blur-[3px]"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white text-accent">
                    <Pause className="h-5 w-5" />
                  </span>
                  <p className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">Arcade paused</p>
                  <p className="font-mono text-sm uppercase tracking-[0.08em] text-muted/85">
                    Press P or Space to resume
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaused(false)}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-soft"
                  >
                    <Play className="h-3.5 w-3.5 text-accent" /> Resume
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* New high score celebration badge */}
          <AnimatePresence>
            {celebrate && (
              <motion.div
                key={celebrate.id}
                role="status"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.82 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                className="pointer-events-none absolute left-1/2 top-[128px] z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-4 py-2 font-mono text-sm font-bold uppercase tracking-[0.08em] text-accent shadow-[0_18px_40px_-18px_rgba(234,88,12,0.75)]"
              >
                <motion.span
                  animate={reduce ? undefined : { rotate: [0, -14, 14, 0], scale: [1, 1.18, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.5 }}
                  className="grid place-items-center"
                >
                  <Trophy className="h-4 w-4" />
                </motion.span>
                <Sparkles className="h-3.5 w-3.5" />
                New high score · {celebrate.score}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col items-start justify-between gap-1.5 border-t border-line bg-[#FCFAF6] px-4 py-3 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.07em] text-muted/75">
              <Gamepad2 className="h-3 w-3 text-accent" />
              {active.short} · {reduce ? 'reduced motion' : '60fps where supported'}
            </p>
            <p className="font-mono text-sm uppercase tracking-[0.06em] text-muted/60">
              Web Audio synth · high scores saved locally · no external assets
            </p>
          </div>
        </div>
      </div>
      {!expanded && <NextSectionCue to="experience" label="Experience" />}
    </section>
  )
}
