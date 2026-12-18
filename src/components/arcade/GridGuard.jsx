import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Check,
  CloudSun,
  Lightbulb,
  Monitor,
  PlugZap,
  Refrigerator,
  RotateCcw,
  Router,
  Snowflake,
  Star,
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

// Weather cycles per difficulty: interval in ms, irradiance factors (% of inverter rating), battery drain rate.
const WEATHER_CONFIG = {
  chill: { interval: 7000, factors: [100, 92, 108, 96, 104], drain: 0.7 },
  standard: { interval: 5200, factors: [100, 68, 115, 82, 95], drain: 1 },
  pro: { interval: 3900, factors: [100, 58, 116, 70, 48], drain: 1.3 },
}

const WIRE_COLORS = {
  emerald: '#10B981',
  amber: '#F59E0B',
  crimson: '#EF4444',
}

function weatherLabel(pct) {
  if (pct >= 110) return 'Peak Noon'
  if (pct >= 95) return 'Sunny'
  if (pct >= 80) return 'Mostly Sunny'
  if (pct >= 60) return 'Partly Cloudy'
  return 'Overcast'
}

function shedCandidates(appliances, breakerMap) {
  const active = appliances.filter((item) => breakerMap[item.id])
  const optional = active.filter((item) => !item.required).sort((a, b) => b.watts - a.watts)
  return optional.length ? optional : active.slice().sort((a, b) => b.watts - a.watts)
}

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
      <text x={x + 12} y={y + 36} fontSize="13" fontWeight="800" fill={nodeState(active)} letterSpacing="0.4">
        {label}
      </text>
      <text x={x + 12} y={y + 48} fontSize="11" fill="#94a3b8" fontFamily="ui-monospace, monospace">
        {value}
      </text>
    </g>
  )
}

function FlowPath({ d, active, status = 'emerald' }) {
  const color = WIRE_COLORS[status] ?? WIRE_COLORS.emerald
  return (
    <>
      <path d={d} fill="none" stroke="#E2DFD6" strokeWidth="2" strokeLinecap="round" />
      {active && (
        <>
          <path d={d} fill="none" stroke={color} strokeOpacity="0.22" strokeWidth="5" strokeLinecap="round" />
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="2 12"
            className="arcade-flow"
            filter="url(#arcadeGlow)"
          />
        </>
      )}
    </>
  )
}

function StarRow({ count, size = 'h-3.5 w-3.5' }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} className={`${size} ${n <= count ? 'fill-current' : 'text-line-strong'}`} />
      ))}
    </span>
  )
}

export default function GridGuard({ audio, onHighScore, paused = false, difficulty = 'standard' }) {
  const [level, setLevel] = useState(0)
  const [breakers, setBreakers] = useState(() => Object.fromEntries(LEVELS[0].appliances.map((item) => [item.id, true])))
  const [energized, setEnergized] = useState(false)
  const [trip, setTrip] = useState(false)
  const [offending, setOffending] = useState([])
  const [message, setMessage] = useState(NEUTRAL_MESSAGE)
  const [score, setScore] = useState(0)
  const [complete, setComplete] = useState(false)
  const [weatherFactor, setWeatherFactor] = useState(100)
  const [battery, setBattery] = useState(100)
  const [levelTrips, setLevelTrips] = useState(0)
  const [levelStars, setLevelStars] = useState(() => LEVELS.map(() => 0))
  const tripTimer = useRef(null)
  const winTimer = useRef(null)
  const batteryRef = useRef(100)
  const weatherIndex = useRef(0)
  const reduce = useReducedMotion()

  const data = LEVELS[level]
  const weatherCfg = WEATHER_CONFIG[difficulty] ?? WEATHER_CONFIG.standard
  const safe = Math.round(data.inverter * 0.8)
  const load = data.appliances.reduce((sum, item) => sum + (breakers[item.id] ? item.watts : 0), 0)
  const pct = Math.round((load / data.inverter) * 100)
  const criticalOffline = data.appliances.filter((item) => item.required && !breakers[item.id])
  const pvOutput = Math.round((data.inverter * weatherFactor) / 100)
  const weather = weatherLabel(weatherFactor)

  const meterColor = pct > 100 ? '#DC2626' : pct > 75 ? '#D97706' : '#059669'
  const meterLabel = pct > 100 ? 'Overload' : pct > 75 ? 'High load' : 'Healthy'
  const circumference = 2 * Math.PI * 46

  const busStatus = trip ? 'crimson' : pct >= 88 || battery < 30 ? 'amber' : 'emerald'
  const branchStatus = trip ? 'amber' : pct >= 88 || battery < 30 ? 'amber' : 'emerald'

  useEffect(
    () => () => {
      window.clearTimeout(tripTimer.current)
      window.clearTimeout(winTimer.current)
    },
    [],
  )

  // Reset the sky when a level or difficulty starts.
  useEffect(() => {
    const config = WEATHER_CONFIG[difficulty] ?? WEATHER_CONFIG.standard
    weatherIndex.current = 0
    setWeatherFactor(config.factors[0])
  }, [level, difficulty])

  // Dynamic day / cloud cycle: PV output fluctuates while the level is active.
  useEffect(() => {
    if (paused || complete) return undefined
    const config = WEATHER_CONFIG[difficulty] ?? WEATHER_CONFIG.standard
    const id = window.setInterval(() => {
      weatherIndex.current = (weatherIndex.current + 1) % config.factors.length
      setWeatherFactor(config.factors[weatherIndex.current])
    }, config.interval)
    return () => window.clearInterval(id)
  }, [paused, difficulty, level, complete])

  const tripBreaker = useCallback(
    (diagnostic, offenderIds = []) => {
      setEnergized(false)
      setTrip(true)
      setOffending(offenderIds)
      setLevelTrips((count) => count + 1)
      setMessage({ tone: 'danger', text: diagnostic })
      audio?.play('buzz')
      window.clearTimeout(tripTimer.current)
      tripTimer.current = window.setTimeout(() => {
        setTrip(false)
        setOffending([])
      }, 1000)
    },
    [audio],
  )

  // Live battery balance while energized: surplus PV charges, deficit drains.
  useEffect(() => {
    if (!energized || paused || complete) return undefined
    const config = WEATHER_CONFIG[difficulty] ?? WEATHER_CONFIG.standard
    const tickMs = 200
    const id = window.setInterval(() => {
      const deficit = load - pvOutput
      const rate =
        deficit > 0
          ? -(deficit / data.inverter) * 26 * config.drain
          : ((pvOutput - load) / data.inverter) * 16
      const next = Math.max(0, Math.min(100, batteryRef.current + rate * (tickMs / 1000)))
      batteryRef.current = next
      setBattery(next)
      if (next <= 0) {
        window.clearInterval(id)
        const offenders = shedCandidates(data.appliances, breakers)
        tripBreaker(
          `Battery depleted — PV supplies only ${pvOutput} W of ${load} W. Shed ${offenders
            .map((item) => item.name)
            .join(' / ')} or wait for the sun to recover the bank.`,
          offenders.map((item) => item.id),
        )
      }
    }, tickMs)
    return () => window.clearInterval(id)
  }, [energized, paused, complete, load, pvOutput, data, difficulty, breakers, tripBreaker])

  const toggleBreaker = (id) => {
    if (complete) return
    window.clearTimeout(tripTimer.current)
    setBreakers((current) => ({ ...current, [id]: !current[id] }))
    setEnergized(false)
    setTrip(false)
    setOffending([])
    setBattery(100)
    batteryRef.current = 100
    setMessage(NEUTRAL_MESSAGE)
    audio?.play('click')
  }

  const energize = () => {
    if (complete) return

    if (criticalOffline.length) {
      setMessage({
        tone: 'warning',
        text: `Critical circuits offline: ${criticalOffline.map((item) => item.name).join(', ')}. Close those breakers.`,
      })
      audio?.play('error')
      return
    }

    if (load === 0) {
      setMessage({ tone: 'warning', text: 'Nothing is routed. Close at least one branch breaker first.' })
      audio?.play('error')
      return
    }

    if (load > safe) {
      const offenders = shedCandidates(data.appliances, breakers)
      tripBreaker(
        `EIM tip: Inverter overloaded by ${load - safe} W — shed ${offenders
          .map((item) => item.name)
          .join(' / ')} or shift heavy loads to Battery.`,
        offenders.map((item) => item.id),
      )
      return
    }

    const marginOk = load <= safe * 0.92
    const stars = 1 + (levelTrips === 0 ? 1 : 0) + (marginOk ? 1 : 0)
    setLevelStars((prev) => {
      const next = [...prev]
      next[level] = stars
      return next
    })

    setEnergized(true)
    setBattery(100)
    batteryRef.current = 100
    const gained = 100 + Math.max(0, Math.round((1 - load / data.inverter) * 150)) + stars * 40
    const total = score + gained
    setScore(total)
    onHighScore?.(total)
    setMessage({
      tone: 'success',
      text: `${data.name} energized — ${load} W stable at ${pct}% load · ${stars}/3 stars. +${gained} pts.`,
    })
    audio?.play('chime')

    if (level === LEVELS.length - 1) {
      setComplete(true)
      winTimer.current = window.setTimeout(() => audio?.play('win'), 220)
    }
  }

  const nextLevel = () => {
    if (level >= LEVELS.length - 1) return
    const next = level + 1
    window.clearTimeout(tripTimer.current)
    setLevel(next)
    setBreakers(Object.fromEntries(LEVELS[next].appliances.map((item) => [item.id, true])))
    setEnergized(false)
    setTrip(false)
    setOffending([])
    setLevelTrips(0)
    setMessage(NEUTRAL_MESSAGE)
    setBattery(100)
    batteryRef.current = 100
    audio?.play('click')
  }

  const reset = () => {
    window.clearTimeout(tripTimer.current)
    window.clearTimeout(winTimer.current)
    weatherIndex.current = 0
    setLevel(0)
    setBreakers(Object.fromEntries(LEVELS[0].appliances.map((item) => [item.id, true])))
    setEnergized(false)
    setTrip(false)
    setOffending([])
    setComplete(false)
    setScore(0)
    setMessage(NEUTRAL_MESSAGE)
    setBattery(100)
    batteryRef.current = 100
    setWeatherFactor(weatherCfg.factors[0])
    setLevelTrips(0)
    setLevelStars(LEVELS.map(() => 0))
    audio?.play('click')
  }

  const totalStars = levelStars.reduce((sum, value) => sum + value, 0)
  const currentStars = levelStars[level] || 0

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {LEVELS.map((item, index) => (
            <span
              key={item.name}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[14px] font-semibold uppercase tracking-[0.07em] ${
                index === level
                  ? 'border-ink bg-ink text-white'
                  : index < level
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-line bg-white text-muted/60'
              }`}
            >
              {levelStars[index] > 0 ? (
                <span className="inline-flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: levelStars[index] }, (_, starIndex) => (
                    <Star key={starIndex} className="h-2.5 w-2.5 fill-current" />
                  ))}
                </span>
              ) : index < level ? (
                <Check className="h-2.5 w-2.5" />
              ) : (
                <span>{index + 1}</span>
              )}
              {item.name}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-mono text-[14px] text-amber-600">
            <Star className="h-3 w-3 fill-current" />
            {totalStars}/9
          </span>
          <span className="flex items-center gap-2">
            <span className="font-mono text-[14px] uppercase tracking-[0.08em] text-muted/60">Score</span>
            <span className="font-mono text-[16px] font-bold text-ink">{score}</span>
          </span>
        </div>
      </div>

      <p className="mb-3 rounded-[10px] border border-line bg-[#FCFAF6] px-3 py-2 text-[14px] leading-relaxed text-muted">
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

              <FlowPath d="M138 45H166" active={energized || trip} status={busStatus} />
              <FlowPath d="M286 45H314" active={energized || trip} status={busStatus} />
              <FlowPath d="M440 45H468" active={energized || trip} status={busStatus} />
              <FlowPath d="M594 45H622" active={energized || trip} status={busStatus} />
              <FlowPath d="M697 74V112H72" active={energized || trip} status={busStatus} />

              <SchematicNode x={8} y={16} w={130} label="SOLAR ARRAY" value={data.solar} active={energized} />
              <SchematicNode x={166} y={16} w={120} label="MPPT" value={`PV ${pvOutput} W`} active={energized} />
              <SchematicNode x={314} y={16} w={126} label="BATTERY" value={`${Math.round(battery)}% reserve`} active={energized} />
              <SchematicNode x={468} y={16} w={126} label="INVERTER" value={`${data.inverter} W`} active={energized} />
              <SchematicNode x={622} y={16} w={150} label="BREAKERS" value="20 A / 30 A bus" active={energized} />

              {data.appliances.map((item, index) => {
                const x = PORT_X[index]
                const on = breakers[item.id]
                const isOffending = trip && offending.includes(item.id)
                const flowing = (energized && on) || isOffending
                const status = isOffending
                  ? 'crimson'
                  : energized && on
                    ? branchStatus
                    : 'emerald'
                return (
                  <g key={item.id}>
                    <FlowPath d={`M${x} 112V170`} active={flowing} status={status} />
                    <circle
                      cx={x}
                      cy={178}
                      r="10"
                      fill={isOffending ? '#fee2e2' : on ? '#fff7ed' : '#ffffff'}
                      stroke={isOffending ? '#ef4444' : on ? '#fdba74' : '#e2dfd6'}
                      strokeWidth={isOffending ? '2' : '1.3'}
                    />
                    <text
                      x={x}
                      y={181.5}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill={isOffending ? '#dc2626' : on ? '#ea580c' : '#94a3b8'}
                      fontFamily="ui-monospace, monospace"
                    >
                      {index + 1}
                    </text>
                    <title>{item.name}</title>
                  </g>
                )
              })}

              <text x="12" y="200" fontSize="11" fill="#94a3b8" fontFamily="ui-monospace, monospace">
                {trip
                  ? 'BREAKER TRIPPED · FAULT ON HIGHLIGHTED CIRCUIT'
                  : energized
                    ? load > pvOutput
                      ? 'CURRENT FLOWING · BATTERY COVERING DEFICIT'
                      : 'CURRENT FLOWING · PV SURPLUS CHARGING'
                    : 'SYSTEM ISOLATED · BREAKERS OPEN'}
              </text>
              <text x="768" y="200" textAnchor="end" fontSize="11" fill="#94a3b8" fontFamily="ui-monospace, monospace">
                SAFE LIMIT {safe} W
              </text>
            </svg>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {data.appliances.map((item, index) => {
              const Icon = item.icon
              const on = breakers[item.id]
              const isOffending = trip && offending.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleBreaker(item.id)}
                  disabled={complete}
                  aria-pressed={on}
                  aria-label={`${on ? 'Open' : 'Close'} ${item.name} breaker`}
                  className={`relative flex min-w-0 flex-col rounded-[11px] border p-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                    isOffending
                      ? `border-red-400 bg-red-50 ring-2 ring-red-300/60 ${reduce ? '' : 'arcade-shake'}`
                      : on
                        ? 'border-accent/35 bg-white shadow-[0_4px_12px_-8px_rgba(234,88,12,0.5)]'
                        : 'border-line bg-[#FAF7F1] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-[7px] ${
                        isOffending ? 'bg-red-100 text-red-600' : on ? 'bg-accent-soft text-accent' : 'bg-pill text-muted'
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
                  <p className="mt-1.5 truncate text-[14px] font-bold leading-tight text-ink">{item.name}</p>
                  <p className="mt-0.5 font-mono text-[14px] text-muted/60">
                    {item.watts} W · {item.amps} A
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="font-mono text-[14px] uppercase tracking-[0.05em] text-muted/40">Port {index + 1}</span>
                    {item.required && (
                      <span className="rounded-full bg-ink px-1 py-0.5 font-mono text-[14px] font-semibold uppercase tracking-[0.04em] text-white">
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
          <div className="mb-2 rounded-[9px] border border-line bg-white px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/75">
                {weatherFactor >= 90 ? (
                  <Sun
                    className={`h-3.5 w-3.5 text-amber-500 ${reduce ? '' : 'animate-[spin_14s_linear_infinite]'}`}
                  />
                ) : (
                  <CloudSun className="h-3.5 w-3.5 text-sky-500" />
                )}
                {weather} {weatherFactor}%
              </span>
              <span className="font-mono text-[12px] text-muted/70">PV {pvOutput} W</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full transition-[width,background-color] duration-700 ease-out"
                style={{
                  width: `${Math.min(100, (weatherFactor / 120) * 100)}%`,
                  background: weatherFactor >= 90 ? '#F59E0B' : weatherFactor >= 65 ? '#FBBF24' : '#94A3B8',
                }}
              />
            </div>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.05em] text-muted/50">
              {energized
                ? load > pvOutput
                  ? `Battery draining · deficit ${load - pvOutput} W`
                  : `PV surplus +${pvOutput - load} W · charging`
                : 'Irradiance shifts PV output while energized'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[14px] font-semibold uppercase tracking-[0.12em] text-muted/65">Inverter load</p>
            <span className="rounded-full border border-line bg-white px-1.5 py-0.5 font-mono text-[14px] uppercase tracking-[0.04em] text-muted/60">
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
              <p className="mt-0.5 font-mono text-[14px] uppercase tracking-[0.05em] text-muted/55">{load} W</p>
            </div>
          </div>

          <div className="mt-1.5 space-y-1 border-t border-line pt-2">
            {[
              { icon: Sun, label: 'Array', value: data.solar },
              { icon: BatteryCharging, label: 'Battery', value: `${Math.round(battery)}% reserve` },
              { icon: PlugZap, label: 'Inverter', value: `${data.inverter} W` },
            ].map((row) => {
              const Icon = row.icon
              return (
                <div key={row.label} className="flex items-center justify-between gap-2 font-mono text-[14px]">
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
            className={`mt-2 flex items-start gap-1.5 rounded-[9px] border px-2 py-1.5 text-[14px] leading-relaxed ${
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

          {energized && !complete && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-[9px] border border-line bg-white px-2 py-1.5">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-muted/60">Level rating</span>
              <StarRow count={currentStars} />
            </div>
          )}

          {complete ? (
            <div className="mt-2">
              <div className="rounded-[9px] border border-emerald-200 bg-emerald-50 px-2 py-2 text-center text-[14px] font-semibold text-emerald-700">
                <p className="inline-flex items-center gap-1">
                  All three grids online · <StarRow count={3} size="h-3 w-3" /> {totalStars}/9 stars
                </p>
                <p className="mt-0.5 font-mono text-[12.5px] font-medium uppercase tracking-[0.06em]">
                  Final score {score}
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[14px] font-semibold text-white transition hover:bg-ink-soft"
              >
                <RotateCcw className="h-3 w-3 text-accent" /> Run the lab again
              </button>
            </div>
          ) : energized ? (
            <button
              type="button"
              onClick={nextLevel}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[14px] font-semibold text-white transition hover:bg-ink-soft"
            >
              {level === LEVELS.length - 1 ? 'Finish' : 'Next level'}
              <ArrowRight className="h-3 w-3 text-accent" />
            </button>
          ) : (
            <button
              type="button"
              onClick={energize}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-accent py-2 text-[14px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(234,88,12,0.9)] transition hover:bg-[#c2410c]"
            >
              <Zap className="h-3.5 w-3.5" /> Energize system
            </button>
          )}

          <div className="mt-1.5 flex items-center justify-between">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 font-mono text-[14px] uppercase tracking-[0.05em] text-muted/45 transition hover:text-ink"
            >
              <RotateCcw className="h-2.5 w-2.5" /> Reset
            </button>
            <span className="inline-flex items-center gap-1 font-mono text-[14px] uppercase tracking-[0.05em] text-muted/40">
              <motion.span
                animate={energized && !reduce ? { opacity: [1, 0.35, 1] } : undefined}
                transition={{ repeat: Infinity, duration: 1.8 }}
                className={`h-1 w-1 rounded-full ${energized ? 'bg-emerald-500' : 'bg-line-strong'}`}
              />
              {energized ? 'Live' : 'Isolated'}
            </span>
          </div>

          <p className="mt-2 border-t border-line pt-1.5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.04em] text-muted/40">
            Stars: 1 for energizing · +1 for zero trips · +1 for a load margin under 92% of the safe ceiling.
          </p>
        </div>
      </div>
    </div>
  )
}
