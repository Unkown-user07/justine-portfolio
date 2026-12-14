import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Check,
  Lightbulb,
  Monitor,
  PlugZap,
  Refrigerator,
  RotateCcw,
  Router,
  Snowflake,
  Sun,
  Zap,
} from 'lucide-react'

const LEVELS = [
  {
    name: 'Off-Grid Cabin',
    mission: 'Keep the LED lights, refrigerator and router online. Shed the heavy loads to stay under 80% inverter capacity.',
    solar: '600 W array',
    battery: '12 V · 200 Ah',
    inverter: 600,
    appliances: [
      { id: 'led', name: 'LED Lights', watts: 60, amps: 20, required: true, icon: Lightbulb },
      { id: 'fridge', name: 'Refrigerator', watts: 180, amps: 20, required: true, icon: Refrigerator },
      { id: 'router', name: 'Wi-Fi Router', watts: 15, amps: 20, required: true, icon: Router },
      { id: 'workstation', name: 'Workstation', watts: 450, amps: 30, required: false, icon: Monitor },
      { id: 'aircon', name: 'Inverter Aircon', watts: 900, amps: 30, required: false, icon: Snowflake },
    ],
  },
  {
    name: 'Hybrid Home',
    mission: 'The work-from-home desk is critical tonight: lights, refrigerator, router and workstation. Aircon is optional.',
    solar: '2.4 kW array',
    battery: '48 V · 100 Ah',
    inverter: 2000,
    appliances: [
      { id: 'led', name: 'LED Lights', watts: 120, amps: 20, required: true, icon: Lightbulb },
      { id: 'fridge', name: 'Refrigerator', watts: 240, amps: 20, required: true, icon: Refrigerator },
      { id: 'router', name: 'Wi-Fi Router', watts: 20, amps: 20, required: true, icon: Router },
      { id: 'workstation', name: 'Workstation', watts: 450, amps: 30, required: true, icon: Monitor },
      { id: 'aircon', name: 'Inverter Aircon', watts: 1200, amps: 30, required: false, icon: Snowflake },
    ],
  },
  {
    name: 'Commercial Microgrid',
    mission: 'Cooling is non-negotiable for the shop floor. Power lights, refrigeration, router and aircon; leave the workstation shed.',
    solar: '6 kW array',
    battery: '48 V · 300 Ah',
    inverter: 3000,
    appliances: [
      { id: 'led', name: 'LED Lights', watts: 240, amps: 20, required: true, icon: Lightbulb },
      { id: 'fridge', name: 'Refrigerator', watts: 300, amps: 20, required: true, icon: Refrigerator },
      { id: 'router', name: 'Wi-Fi Router', watts: 30, amps: 20, required: true, icon: Router },
      { id: 'workstation', name: 'Workstation', watts: 900, amps: 30, required: false, icon: Monitor },
      { id: 'aircon', name: 'Inverter Aircon', watts: 1500, amps: 30, required: true, icon: Snowflake },
    ],
  },
]

const PORT_X = [72, 224, 376, 528, 680]
const NEUTRAL_MESSAGE = { tone: 'neutral', text: 'Toggle branch breakers, then energize the system.' }

function nodeState(active) {
  return active ? '#141E30' : '#64748B'
}

function SchematicNode({ x, y, w, label, value, active }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height="58"
        rx="10"
        fill={active ? '#fff7ed' : '#ffffff'}
        stroke={active ? '#fdba74' : '#e8e6df'}
        strokeWidth="1.2"
      />
      <circle cx={x + 12} cy={y + 14} r="3" fill={active ? '#ea580c' : '#cbd5e1'} />
      <text x={x + 12} y={y + 36} fontSize="10" fontWeight="800" fill={nodeState(active)} letterSpacing="0.4">
        {label}
      </text>
      <text x={x + 12} y={y + 48} fontSize="7.5" fill="#94a3b8" fontFamily="ui-monospace, monospace">
        {value}
      </text>
    </g>
  )
}

function FlowPath({ d, active }) {
  return (
    <>
      <path d={d} fill="none" stroke="#E2DFD6" strokeWidth="2" strokeLinecap="round" />
      {active && (
        <path
          d={d}
          fill="none"
          stroke="#EA580C"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="3 11"
          className="arcade-flow"
          filter="url(#arcadeGlow)"
        />
      )}
    </>
  )
}

export default function GridGuard({ audio, onHighScore }) {
  const [level, setLevel] = useState(0)
  const [breakers, setBreakers] = useState(() => Object.fromEntries(LEVELS[0].appliances.map((item) => [item.id, true])))
  const [energized, setEnergized] = useState(false)
  const [trip, setTrip] = useState(false)
  const [message, setMessage] = useState(NEUTRAL_MESSAGE)
  const [score, setScore] = useState(0)
  const [complete, setComplete] = useState(false)
  const tripTimer = useRef(null)
  const reduce = useReducedMotion()

  const data = LEVELS[level]
  const safe = Math.round(data.inverter * 0.8)
  const load = data.appliances.reduce((sum, item) => sum + (breakers[item.id] ? item.watts : 0), 0)
  const pct = Math.round((load / data.inverter) * 100)
  const criticalOffline = data.appliances.filter((item) => item.required && !breakers[item.id])

  const meterColor = pct > 100 ? '#DC2626' : pct > 75 ? '#D97706' : '#059669'
  const meterLabel = pct > 100 ? 'Overload' : pct > 75 ? 'High load' : 'Healthy'
  const circumference = 2 * Math.PI * 46

  useEffect(() => () => window.clearTimeout(tripTimer.current), [])

  const toggleBreaker = (id) => {
    setBreakers((current) => ({ ...current, [id]: !current[id] }))
    setEnergized(false)
    setMessage(NEUTRAL_MESSAGE)
    audio?.play('click')
  }

  const tripBreaker = (diagnostic) => {
    setEnergized(false)
    setTrip(true)
    setMessage({ tone: 'danger', text: diagnostic })
    audio?.play('buzz')
    window.clearTimeout(tripTimer.current)
    tripTimer.current = window.setTimeout(() => setTrip(false), 650)
  }

  const energize = () => {
    if (criticalOffline.length) {
      setMessage({
        tone: 'warning',
        text: `Critical circuits offline: ${criticalOffline.map((item) => item.name).join(', ')}. Close those breakers.`,
      })
      audio?.play('error')
      return
    }

    if (load > safe) {
      tripBreaker(
        `Breaker trip: ${load} W demand exceeds the ${safe} W safe ceiling (80% of ${data.inverter} W). Shed ${
          load - safe
        } W and retry.`,
      )
      return
    }

    if (load === 0) {
      setMessage({ tone: 'warning', text: 'Nothing is routed. Close at least one branch breaker first.' })
      audio?.play('error')
      return
    }

    setEnergized(true)
    const gained = 100 + Math.max(0, Math.round((1 - load / data.inverter) * 150))
    setScore((current) => {
      const next = current + gained
      onHighScore?.(next)
      return next
    })
    setMessage({
      tone: 'success',
      text: `${data.name} energized — ${load} W stable at ${pct}% inverter load. +${gained} pts.`,
    })
    audio?.play('chime')
    if (level === LEVELS.length - 1) {
      setComplete(true)
      window.setTimeout(() => audio?.play('win'), 220)
    }
  }

  const nextLevel = () => {
    if (level >= LEVELS.length - 1) return
    const next = level + 1
    setLevel(next)
    setBreakers(Object.fromEntries(LEVELS[next].appliances.map((item) => [item.id, true])))
    setEnergized(false)
    setTrip(false)
    setMessage(NEUTRAL_MESSAGE)
    audio?.play('click')
  }

  const reset = () => {
    setLevel(0)
    setBreakers(Object.fromEntries(LEVELS[0].appliances.map((item) => [item.id, true])))
    setEnergized(false)
    setTrip(false)
    setComplete(false)
    setScore(0)
    setMessage(NEUTRAL_MESSAGE)
    audio?.play('click')
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {LEVELS.map((item, index) => (
            <span
              key={item.name}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.07em] ${
                index === level
                  ? 'border-ink bg-ink text-white'
                  : index < level
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-line bg-white text-muted/60'
              }`}
            >
              {index < level ? <Check className="h-2.5 w-2.5" /> : <span>{index + 1}</span>}
              {item.name}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted/60">Score</span>
          <span className="font-mono text-[13px] font-bold text-ink">{score}</span>
        </div>
      </div>

      <p className="mb-3 rounded-[10px] border border-line bg-[#FCFAF6] px-3 py-2 text-[11px] leading-relaxed text-muted">
        <span className="font-semibold text-ink">{data.name}:</span> {data.mission}
      </p>

      <div className="grid gap-3 lg:grid-cols-[1.45fr_0.55fr]">
        <div>
          <div
            className={`relative overflow-hidden rounded-[14px] border border-line bg-[#FDFCF9] ${
              trip && !reduce ? 'arcade-shake' : ''
            }`}
          >
            <svg viewBox="0 0 780 210" className="h-auto w-full" role="img" aria-label={`${data.name} solar schematic`}>
              <defs>
                <pattern id="gridguardGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="#141e3008" strokeWidth="1" />
                </pattern>
                <filter id="arcadeGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="1.8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect width="780" height="210" fill="url(#gridguardGrid)" />

              <FlowPath d="M138 45H166" active={energized} />
              <FlowPath d="M286 45H314" active={energized} />
              <FlowPath d="M440 45H468" active={energized} />
              <FlowPath d="M594 45H622" active={energized} />
              <FlowPath d="M697 74V112H72" active={energized} />

              <SchematicNode x={8} y={16} w={130} label="SOLAR ARRAY" value={data.solar} active={energized} />
              <SchematicNode x={166} y={16} w={120} label="MPPT" value="Charge control" active={energized} />
              <SchematicNode x={314} y={16} w={126} label="BATTERY" value={data.battery} active={energized} />
              <SchematicNode x={468} y={16} w={126} label="INVERTER" value={`${data.inverter} W`} active={energized} />
              <SchematicNode x={622} y={16} w={150} label="BREAKERS" value="20 A / 30 A bus" active={energized} />

              {data.appliances.map((item, index) => {
                const x = PORT_X[index]
                const on = breakers[item.id]
                return (
                  <g key={item.id}>
                    <FlowPath d={`M${x} 112V170`} active={energized && on} />
                    <circle
                      cx={x}
                      cy={178}
                      r="10"
                      fill={on ? '#fff7ed' : '#ffffff'}
                      stroke={on ? '#fdba74' : '#e2dfd6'}
                      strokeWidth="1.3"
                    />
                    <text
                      x={x}
                      y={181.5}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fill={on ? '#ea580c' : '#94a3b8'}
                      fontFamily="ui-monospace, monospace"
                    >
                      {index + 1}
                    </text>
                    <title>{item.name}</title>
                  </g>
                )
              })}

              <text x="12" y="200" fontSize="7.5" fill="#94a3b8" fontFamily="ui-monospace, monospace">
                {energized ? 'CURRENT FLOWING · SYSTEM STABLE' : 'SYSTEM ISOLATED · BREAKERS OPEN'}
              </text>
              <text x="768" y="200" textAnchor="end" fontSize="7.5" fill="#94a3b8" fontFamily="ui-monospace, monospace">
                SAFE LIMIT {safe} W
              </text>
            </svg>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {data.appliances.map((item, index) => {
              const Icon = item.icon
              const on = breakers[item.id]
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleBreaker(item.id)}
                  aria-pressed={on}
                  aria-label={`${on ? 'Open' : 'Close'} ${item.name} breaker`}
                  className={`relative flex min-w-0 flex-col rounded-[11px] border p-2.5 text-left transition-all ${
                    on
                      ? 'border-accent/35 bg-white shadow-[0_4px_12px_-8px_rgba(234,88,12,0.5)]'
                      : 'border-line bg-[#FAF7F1] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-[7px] ${
                        on ? 'bg-accent-soft text-accent' : 'bg-pill text-muted'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                    </span>
                    <span
                      className={`mt-0.5 flex h-4 w-7 shrink-0 items-center rounded-full p-[2px] transition-colors ${
                        on ? 'bg-emerald-500' : 'bg-line-strong'
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                          on ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-[10.5px] font-bold leading-tight text-ink">{item.name}</p>
                  <p className="mt-0.5 font-mono text-[8px] text-muted/60">
                    {item.watts} W · {item.amps} A
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="font-mono text-[7px] uppercase tracking-[0.05em] text-muted/40">Port {index + 1}</span>
                    {item.required && (
                      <span className="rounded-full bg-ink px-1 py-0.5 font-mono text-[6.5px] font-semibold uppercase tracking-[0.04em] text-white">
                        Critical
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col rounded-[14px] border border-line bg-[#FAF7F1] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-muted/65">Inverter load</p>
            <span className="rounded-full border border-line bg-white px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.04em] text-muted/60">
              {meterLabel}
            </span>
          </div>

          <div className="relative mx-auto mt-1.5 grid h-[104px] w-[104px] place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="46" fill="none" stroke="#EDEAE3" strokeWidth="9" />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke={meterColor}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - Math.min(pct || 0, 100) / 100)}
                className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
              />
            </svg>
            <div className="text-center">
              <p className="text-[21px] font-extrabold leading-none tracking-[-0.04em]" style={{ color: meterColor }}>
                {pct}%
              </p>
              <p className="mt-0.5 font-mono text-[7.5px] uppercase tracking-[0.05em] text-muted/55">{load} W</p>
            </div>
          </div>

          <div className="mt-1.5 space-y-1 border-t border-line pt-2">
            {[
              { icon: Sun, label: 'Array', value: data.solar },
              { icon: BatteryCharging, label: 'Battery', value: data.battery },
              { icon: PlugZap, label: 'Inverter', value: `${data.inverter} W` },
            ].map((row) => {
              const Icon = row.icon
              return (
                <div key={row.label} className="flex items-center justify-between gap-2 font-mono text-[8.5px]">
                  <span className="flex items-center gap-1 text-muted/55">
                    <Icon className="h-2.5 w-2.5 text-accent" /> {row.label}
                  </span>
                  <span className="text-ink/70">{row.value}</span>
                </div>
              )
            })}
          </div>

          <div
            role="status"
            className={`mt-2 flex items-start gap-1.5 rounded-[9px] border px-2 py-1.5 text-[9.5px] leading-relaxed ${
              message.tone === 'danger'
                ? 'border-red-200 bg-red-50 text-red-700'
                : message.tone === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : message.tone === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-line bg-white text-muted'
            }`}
          >
            {message.tone === 'success' ? (
              <Check className="mt-0.5 h-3 w-3 shrink-0" />
            ) : message.tone === 'neutral' ? (
              <Zap className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>

          {complete ? (
            <div className="mt-2">
              <p className="rounded-[9px] border border-emerald-200 bg-emerald-50 px-2 py-2 text-center text-[10px] font-semibold text-emerald-700">
                All three grids online. Final score {score}.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[10.5px] font-semibold text-white transition hover:bg-ink-soft"
              >
                <RotateCcw className="h-3 w-3 text-accent" /> Run the lab again
              </button>
            </div>
          ) : energized ? (
            <button
              type="button"
              onClick={nextLevel}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[10.5px] font-semibold text-white transition hover:bg-ink-soft"
            >
              {level === LEVELS.length - 1 ? 'Finish' : 'Next level'}
              <ArrowRight className="h-3 w-3 text-accent" />
            </button>
          ) : (
            <button
              type="button"
              onClick={energize}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-accent py-2 text-[10.5px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(234,88,12,0.9)] transition hover:bg-[#c2410c]"
            >
              <Zap className="h-3.5 w-3.5" /> Energize system
            </button>
          )}

          <div className="mt-1.5 flex items-center justify-between">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.05em] text-muted/45 transition hover:text-ink"
            >
              <RotateCcw className="h-2.5 w-2.5" /> Reset
            </button>
            <span className="inline-flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.05em] text-muted/40">
              <motion.span
                animate={energized && !reduce ? { opacity: [1, 0.35, 1] } : undefined}
                transition={{ repeat: Infinity, duration: 1.8 }}
                className={`h-1 w-1 rounded-full ${energized ? 'bg-emerald-500' : 'bg-line-strong'}`}
              />
              {energized ? 'Live' : 'Isolated'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
