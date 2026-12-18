import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CircuitBoard, Coffee, Gamepad2, Loader2, RotateCcw, ShieldCheck, Trophy, Volume2, VolumeX } from 'lucide-react'
import useArcadeAudio from '../hooks/useArcadeAudio.js'
import useHighScore from '../hooks/useHighScore.js'

// Heavy canvas games load on demand so the first paint stays light.
const GridGuard = lazy(() => import('./arcade/GridGuard.jsx'))
const KopiRush = lazy(() => import('./arcade/KopiRush.jsx'))
const FirewallDefense = lazy(() => import('./arcade/FirewallDefense.jsx'))

function GameLoading({ label }) {
  return (
    <div className="flex h-[360px] flex-col items-center justify-center gap-2 text-muted">
      <Loader2 className="h-5 w-5 animate-spin text-accent motion-reduce:animate-none" aria-hidden />
      <p role="status" className="font-mono text-[13px] uppercase tracking-[0.1em]">
        Loading {label}…
      </p>
    </div>
  )
}

const GAMES = [
  {
    id: 'gridguard',
    label: 'GridGuard',
    short: 'Solar & circuit puzzle',
    icon: CircuitBoard,
    highScoreKey: 'gridguard',
  },
  {
    id: 'kopi',
    label: 'Kopi Rush',
    short: 'POS speed challenge',
    icon: Coffee,
    highScoreKey: 'kopi',
  },
  {
    id: 'firewall',
    label: 'Firewall',
    short: 'Canvas cyber-arcade',
    icon: ShieldCheck,
    highScoreKey: 'firewall',
  },
]

export default function Arcade({ requestedGame, onGameHandled }) {
  const [tab, setTab] = useState('gridguard')
  const [resetKey, setResetKey] = useState(0)
  const reduce = useReducedMotion()
  const audio = useArcadeAudio()

  useEffect(() => {
    if (!requestedGame) return
    if (GAMES.some((game) => game.id === requestedGame)) {
      setTab(requestedGame)
      setResetKey((key) => key + 1)
    }
    onGameHandled?.()
  }, [requestedGame, onGameHandled])

  const [gridBest, submitGrid] = useHighScore('gridguard')
  const [kopiBest, submitKopi] = useHighScore('kopi')
  const [firewallBest, submitFirewall] = useHighScore('firewall')

  const bestByGame = { gridguard: gridBest, kopi: kopiBest, firewall: firewallBest }
  const active = GAMES.find((game) => game.id === tab) ?? GAMES[0]
  const activeBest = bestByGame[active.id]

  const resetActive = () => {
    setResetKey((key) => key + 1)
    audio.play('click')
  }

  return (
    <section id="arcade" aria-labelledby="arcade-title" className="scroll-mt-24">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-[13px]">Interactive arcade &amp; simulation lab</p>
          <h2
            id="arcade-title"
            className="mt-1.5 text-[38px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[42px]"
          >
            Systems you can play with
          </h2>
          <p className="mt-1.5 max-w-[620px] text-[15.5px] leading-relaxed text-muted">
            Three small builds pulled from the same work: solar load routing, a cafe POS rush, and a canvas defense game.
            Real interactions, synthesized sound, no external assets.
          </p>
        </div>
        <p className="hidden shrink-0 items-center gap-1.5 font-mono text-[12.5px] uppercase tracking-[0.1em] text-muted/50 sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          Playable · keyboard + touch
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line bg-[#FCFAF6] px-3 py-3 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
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
                  onClick={() => {
                    setTab(game.id)
                    audio.play('click')
                  }}
                  title={game.label === 'Firewall' ? 'Firewall Defense' : game.label}
                  className={`relative flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-semibold transition-colors ${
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

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[13px] font-semibold text-amber-800"
              title={`Best ${active.label} score on this device`}
            >
              <Trophy className="h-3 w-3 text-amber-500" />
              High score
              <span className="rounded-full bg-white px-1.5 py-0.5 text-[13px] tabular-nums">{activeBest}</span>
            </span>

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
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[12.5px] font-semibold uppercase tracking-[0.05em] transition ${
                audio.muted
                  ? 'border-line bg-white text-muted/60 hover:text-ink'
                  : 'border-accent/30 bg-accent-soft text-accent'
              }`}
            >
              {audio.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {audio.muted ? 'Muted' : 'Sound'}
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-5">
          <div key={`${tab}-${resetKey}`} id={`arcade-panel-${tab}`} role="tabpanel" aria-labelledby={`arcade-tab-${tab}`}>
            <Suspense fallback={<GameLoading label={active.label} />}>
              {tab === 'gridguard' && <GridGuard audio={audio} onHighScore={submitGrid} />}
              {tab === 'kopi' && <KopiRush audio={audio} onHighScore={submitKopi} best={kopiBest} />}
              {tab === 'firewall' && (
                <FirewallDefense audio={audio} onHighScore={submitFirewall} best={firewallBest} />
              )}
            </Suspense>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-1.5 border-t border-line bg-[#FCFAF6] px-4 py-3 sm:flex-row sm:items-center">
          <p className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.07em] text-muted/50">
            <Gamepad2 className="h-3 w-3 text-accent" />
            {active.short} · {reduce ? 'reduced motion' : '60fps where supported'}
          </p>
          <p className="font-mono text-[7.5px] uppercase tracking-[0.06em] text-muted/35">
            Web Audio synth · high scores saved locally · no external assets
          </p>
        </div>
      </div>
    </section>
  )
}
