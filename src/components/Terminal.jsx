import { useEffect, useRef, useState } from 'react'
import { ChevronRight, TerminalSquare } from 'lucide-react'
import { LIVE_PROJECTS, PROFILE, PROJECTS, STACK, STACK_GROUPS } from '../data/content.js'
import ScrollReveal from './ScrollReveal.jsx'
import NextSectionCue from './NextSectionCue.jsx'
import SplitReveal from './SplitReveal.jsx'

const PROMPT = 'justine@davao-dev:~$'

const CHIPS = ['help', 'whoami', 'projects --live', 'skills --stack', 'solar --status', 'contact', 'clear']

const LINK = 'text-[#7DD3FC] underline decoration-[#7DD3FC]/40 underline-offset-2 hover:text-white'

function Line({ children, tone = 'output' }) {
  return (
    <div
      className={`whitespace-pre-wrap break-words font-mono text-sm leading-relaxed ${
        tone === 'input'
          ? 'text-[#FDE68A]'
          : tone === 'error'
            ? 'text-[#FCA5A5]'
            : tone === 'muted'
              ? 'text-[#94A3B8]'
              : 'text-[#E2E8F0]'
      }`}
    >
      {children}
    </div>
  )
}

function solarReading() {
  const round = (value, digits = 1) => value.toFixed(digits)
  const pv = round(3.2 + (Math.random() - 0.5) * 0.6)
  const battery = Math.min(100, Math.max(60, Math.round(94 + (Math.random() - 0.5) * 8)))
  const load = Math.min(90, Math.max(15, Math.round(42 + (Math.random() - 0.5) * 18)))
  return [
    `PV Array:       ${pv} kW`,
    `Battery SOC:    ${battery}%`,
    `Inverter Load:  ${load}%`,
    `Grid Sync:      OK`,
    `Read at:        ${new Date().toLocaleTimeString()}`,
  ]
}

export default function Terminal() {
  const [lines, setLines] = useState([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const inputRef = useRef(null)
  const outputRef = useRef(null)

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [lines])

  const print = (content, tone = 'output') => [
    { key: `line-${Date.now()}-${Math.random()}`, content, tone },
  ]

  const run = (raw) => {
    const command = raw.trim().toLowerCase()

    if (!command) return []

    if (command === 'clear') {
      setLines([])
      return null
    }

    if (command === 'help') {
      return [
        ['help              list every command'],
        ['whoami            dual-discipline profile'],
        ['projects --live   live and shipped systems'],
        ['skills --stack    software and field skills'],
        ['solar --status    simulated hybrid solar telemetry'],
        ['contact           email, phone and GitHub'],
        ['clear             wipe the screen'],
      ].flatMap(([line]) => print(line))
    }

    if (command === 'whoami') {
      return [
        ...print(`${PROFILE.name} — ${PROFILE.role}`),
        ...print('BSIT at Davao Del Sur State College · EIM certified (2024)'),
        ...print('San Vicente, Matanao, Davao del Sur, Philippines'),
        ...print('Builds Laravel, React, Next.js and Python systems, and wires PEC-compliant solar.'),
        ...print('Two live deployments in production today.', 'muted'),
      ]
    }

    if (command.startsWith('projects')) {
      const live = LIVE_PROJECTS.map((project) => ({
        key: project.id,
        tone: 'output',
        content: (
          <span>
            {project.title} — live on {project.deployHost}:{' '}
            <a href={project.live} target="_blank" rel="noopener noreferrer" className={LINK}>
              {project.live}
            </a>
          </span>
        ),
      }))
      const shipped = PROJECTS.filter((project) => project.featured && !project.liveDeployed).map((project) => ({
        key: project.id,
        tone: 'output',
        content: (
          <span>
            {project.title} — {project.tech.join(', ')}
            {project.repo ? (
              <>
                {' · '}
                <a href={project.repo} target="_blank" rel="noopener noreferrer" className={LINK}>
                  repo
                </a>
              </>
            ) : null}
          </span>
        ),
      }))
      return [
        ...print('Live deployed:', 'muted'),
        ...live,
        ...print('Core builds:', 'muted'),
        ...shipped,
      ]
    }

    if (command.startsWith('skills')) {
      const groups = STACK_GROUPS.flatMap((group) => {
        const names = STACK.filter((skill) => skill.group === group).map((skill) => skill.name)
        return print(`${group}: ${names.join(', ')}`)
      })
      return [...print('Software and field capabilities:', 'muted'), ...groups]
    }

    if (command.startsWith('solar')) {
      return [
        ...print('Off-grid hybrid solar — simulated telemetry:', 'muted'),
        ...solarReading().map((line) => print(line)),
      ]
    }

    if (command === 'contact') {
      const email = PROFILE.emailAddress
      return [
        ...print(
          <span>
            Email: <a href={`mailto:${email}`} className={LINK}>{email}</a>
          </span>,
        ),
        ...print(
          <span>
            Phone: <a href={PROFILE.phoneHref} className={LINK}>{PROFILE.phone}</a>
          </span>,
        ),
        ...print('Location: San Vicente, Matanao, Davao del Sur, Philippines'),
        ...print(
          <span>
            GitHub:{' '}
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className={LINK}>
              github.com/Unkown-user07
            </a>
          </span>,
        ),
      ]
    }

    return print(`command not found: ${raw.trim()} — type "help" for the list.`, 'error')
  }

  const submit = (event) => {
    event.preventDefault()
    const raw = input
    if (!raw.trim()) return
    const echo = {
      key: `cmd-${Date.now()}`,
      tone: 'input',
      content: `${PROMPT} ${raw}`,
    }
    const result = run(raw)
    if (result !== null) setLines((current) => [...current, echo, ...result].slice(-120))
    setHistory((current) => [...current, raw].slice(-30))
    setHistoryIndex(-1)
    setInput('')
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!history.length) return
      const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(next)
      setInput(history[next])
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (historyIndex < 0) return
      const next = historyIndex + 1
      if (next >= history.length) {
        setHistoryIndex(-1)
        setInput('')
      } else {
        setHistoryIndex(next)
        setInput(history[next])
      }
    }
  }

  const quick = (command) => {
    if (command === 'clear') {
      setLines([])
      return
    }
    const result = run(command)
    if (result === null) return
    setLines((current) =>
      [
        ...current,
        { key: `chip-${Date.now()}`, tone: 'input', content: `${PROMPT} ${command}` },
        ...result,
      ].slice(-120),
    )
    inputRef.current?.focus()
  }

  return (
    <section
      id="terminal"
      aria-labelledby="terminal-title"
      className="relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-28"
    >
      <div className="mb-4">
        <p className="eyebrow text-sm">Developer console</p>
        <SplitReveal
          as="h2"
          id="terminal-title"
          lines={['Talk to the machine']}
          className="mt-2 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-5xl"
        />
        <p className="mt-3 max-w-[640px] text-base leading-relaxed text-muted">
          A small shell for recruiters in a hurry. Type a command, press Enter, and use the arrow keys for history.
        </p>
      </div>

      <ScrollReveal delay={70}>
        <div className="overflow-hidden rounded-[20px] border border-[#24304A] bg-[#0B1120] shadow-[0_26px_70px_-34px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F87171]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
          </span>
          <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-sm text-[#CBD5E1]">
            <TerminalSquare className="h-3.5 w-3.5 text-[#F97316]" /> justine@davao-dev — zsh
          </span>
          <span className="ml-auto font-mono text-sm uppercase tracking-[0.1em] text-slate-400">
            interactive · not a real shell
          </span>
        </div>

        <div
          ref={outputRef}
          onClick={() => inputRef.current?.focus()}
          className="h-[340px] cursor-text overflow-y-auto overscroll-contain px-4 py-3.5 sm:h-[360px]"
          aria-live="polite"
        >
          <Line tone="muted">Justine.dev developer console — type &quot;help&quot; to start.</Line>
          <Line tone="muted">Use ↑ ↓ for command history.</Line>
          <div className="h-2" />
          {lines.map((line) => (
            <Line key={line.key} tone={line.tone}>
              {line.content}
            </Line>
          ))}

          <form onSubmit={submit} className="mt-1 flex items-center gap-2">
            <span className="shrink-0 font-mono text-sm font-semibold text-[#34D399]">{PROMPT}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal command"
              placeholder="help"
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-white caret-[#F97316] outline-none placeholder:text-white/60"
            />
            <span className="h-4 w-2 shrink-0 animate-pulse bg-[#F97316] motion-reduce:animate-none" aria-hidden />
            <button type="submit" className="sr-only">
              Run command
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-white/[0.03] px-4 py-3">
          {CHIPS.map((command) => (
            <button
              key={command}
              type="button"
              onClick={() => quick(command)}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1.5 font-mono text-sm text-[#CBD5E1] transition hover:border-[#F97316]/70 hover:text-white"
            >
              <ChevronRight className="h-3 w-3 text-[#F97316]" />
              {command}
            </button>
          ))}
        </div>
        </div>
      </ScrollReveal>
      <NextSectionCue to="contact" label="Contact" />
    </section>
  )
}
