import { useEffect, useReducer, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Coffee, Cookie, CupSoda, Flame, Play, RotateCcw, Timer, Trophy, X } from 'lucide-react'

const FEVER_STREAK = 5
const TIP_AMOUNT = 25

const DIFFICULTY = {
  chill: { label: 'Chill', seconds: 52, patience: 1.35, spawn: 1.25 },
  standard: { label: 'Standard', seconds: 45, patience: 1, spawn: 1 },
  pro: { label: 'Pro', seconds: 38, patience: 0.72, spawn: 0.78 },
}

const MENU = [
  { id: 'spanish', name: 'Spanish Latte', price: 120, stock: 8, icon: Coffee, tint: '#B45309' },
  { id: 'americano', name: 'Iced Americano', price: 95, stock: 8, icon: CupSoda, tint: '#7C5C46' },
  { id: 'macchiato', name: 'Caramel Macchiato', price: 135, stock: 6, icon: CupSoda, tint: '#C2410C' },
  { id: 'ensaymada', name: 'Ensaymada', price: 65, stock: 8, icon: Cookie, tint: '#D97706' },
  { id: 'matcha', name: 'Matcha Latte', price: 145, stock: 6, icon: Coffee, tint: '#4D7C0F' },
  { id: 'pandesal', name: 'Cheese Pandesal', price: 55, stock: 8, icon: Cookie, tint: '#A16207' },
]

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })

function multiplierFor(combo) {
  return combo >= 8 ? 3 : combo >= 5 ? 2 : 1
}

function initialStock() {
  return Object.fromEntries(MENU.map((item) => [item.id, item.stock]))
}

function makeOrder(item, id, seq, patienceMult) {
  const patience = (6.5 + Math.random() * 4) * patienceMult
  return { id, item: item.id, patience, max: patience, seq }
}

function initialState(difficulty = 'standard') {
  const cfg = DIFFICULTY[difficulty] ?? DIFFICULTY.standard
  return {
    status: 'idle',
    difficulty,
    roundSeconds: cfg.seconds,
    time: cfg.seconds,
    orders: [],
    stock: initialStock(),
    score: 0,
    served: 0,
    missed: 0,
    combo: 0,
    bestStreak: 0,
    tips: 0,
    elapsed: 0,
    spawnIn: 1.2 * cfg.spawn,
    floaters: [],
    nextOrder: 1,
    seq: 0,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'start': {
      const cfg = DIFFICULTY[action.difficulty] ?? DIFFICULTY.standard
      const fresh = initialState(action.difficulty)
      const orders = [
        makeOrder(MENU[0], 1, 1, cfg.patience),
        makeOrder(MENU[2], 2, 2, cfg.patience),
      ]
      return { ...fresh, status: 'playing', orders, nextOrder: 3, seq: 2, spawnIn: 1.1 * cfg.spawn }
    }

    case 'tick': {
      if (state.status !== 'playing') return state
      const dt = action.dt
      const cfg = DIFFICULTY[state.difficulty] ?? DIFFICULTY.standard
      const time = Math.max(0, state.time - dt)
      let missedNow = 0
      const keep = []

      state.orders.forEach((order) => {
        const patience = order.patience - dt
        if (patience <= 0) missedNow += 1
        else keep.push({ ...order, patience })
      })

      let spawnIn = state.spawnIn - dt
      let nextOrder = state.nextOrder
      let seq = state.seq
      if (spawnIn <= 0 && keep.length < 3) {
        const item = MENU[Math.floor(Math.random() * MENU.length)]
        keep.push(makeOrder(item, nextOrder + 1, seq + 1, cfg.patience))
        nextOrder += 1
        seq += 1
        spawnIn = (1.3 + Math.random() * 1.1) * cfg.spawn
      }

      const floaters = state.floaters
        .map((floater) => ({ ...floater, life: floater.life - dt }))
        .filter((floater) => floater.life > 0)

      return {
        ...state,
        time,
        orders: keep,
        spawnIn,
        nextOrder,
        seq,
        elapsed: state.elapsed + dt,
        missed: state.missed + missedNow,
        combo: missedNow ? 0 : state.combo,
        floaters,
        status: time <= 0 ? 'over' : 'playing',
      }
    }

    case 'serve': {
      if (state.status !== 'playing') return state
      if ((state.stock[action.item] ?? 0) <= 0) return state
      const orderIndex = state.orders.findIndex((order) => order.item === action.item)
      if (orderIndex === -1) return state

      const item = MENU.find((entry) => entry.id === action.item)
      const combo = state.combo + 1
      const multiplier = multiplierFor(combo)
      const tip = combo >= FEVER_STREAK ? TIP_AMOUNT : 0
      const earned = item.price * multiplier + tip
      const seq = state.seq + 1

      const floaters = [
        ...state.floaters.slice(-5),
        { id: `cash-${seq}`, item: action.item, text: `+${peso.format(earned)}`, life: 1, tone: 'cash' },
      ]
      if (tip) {
        floaters.push({ id: `tip-${seq}`, item: action.item, text: `+₱${tip} TIP`, life: 1.2, tone: 'tip' })
      }

      return {
        ...state,
        orders: state.orders.filter((entry) => entry.id !== state.orders[orderIndex].id),
        stock: { ...state.stock, [action.item]: state.stock[action.item] - 1 },
        score: state.score + earned,
        served: state.served + 1,
        tips: state.tips + tip,
        combo,
        bestStreak: Math.max(state.bestStreak, combo),
        floaters,
        seq,
      }
    }

    case 'restock': {
      const item = MENU.find((entry) => entry.id === action.item)
      const seq = state.seq + 1
      return {
        ...state,
        stock: { ...state.stock, [action.item]: item.stock },
        floaters: [
          ...state.floaters.slice(-5),
          { id: `restock-${seq}`, item: action.item, text: 'Restocked', life: 1, tone: 'restock' },
        ],
        seq,
      }
    }

    case 'restockLow': {
      const low = MENU.filter((item) => (state.stock[item.id] ?? 0) <= 2)
      if (!low.length) return state
      let seq = state.seq
      const stock = { ...state.stock }
      const floaters = [...state.floaters.slice(-5)]
      low.forEach((item) => {
        stock[item.id] = item.stock
        seq += 1
        floaters.push({ id: `restock-${seq}`, item: item.id, text: 'Restocked', life: 1, tone: 'restock' })
      })
      return { ...state, stock, floaters: floaters.slice(-6), seq }
    }

    case 'reset':
      return initialState(state.difficulty)

    default:
      return state
  }
}

export default function KopiRush({ audio, onHighScore, best = 0, paused = false, difficulty = 'standard' }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(difficulty))
  const reduce = useReducedMotion()
  const stateRef = useRef(state)
  const pausedRef = useRef(paused)
  const submittedRef = useRef(false)
  const serveRef = useRef(null)

  stateRef.current = state
  pausedRef.current = paused

  useEffect(() => {
    if (state.status !== 'playing' || paused) return undefined
    const id = window.setInterval(() => dispatch({ type: 'tick', dt: 0.1 }), 100)
    return () => window.clearInterval(id)
  }, [state.status, paused])

  // Submit once the round ends.
  useEffect(() => {
    if (state.status === 'over') {
      if (!submittedRef.current) {
        submittedRef.current = true
        onHighScore?.(state.score)
      }
    } else {
      submittedRef.current = false
    }
  }, [state.status, state.score, onHighScore])

  const serveItem = (itemId) => {
    if (pausedRef.current) return
    const current = stateRef.current
    if (current.status !== 'playing') return
    if ((current.stock[itemId] ?? 0) <= 0) {
      dispatch({ type: 'restock', item: itemId })
      audio?.play('click')
      return
    }
    const hasOrder = current.orders.some((order) => order.item === itemId)
    if (!hasOrder) {
      audio?.play('error')
      return
    }
    const nextCombo = current.combo + 1
    const nextFever = nextCombo >= FEVER_STREAK
    dispatch({ type: 'serve', item: itemId })
    if (nextFever) {
      const pitch = Math.min(1.65, 1.05 + (nextCombo - FEVER_STREAK) * 0.07)
      audio?.play('ding', { pitch })
      if (nextCombo === FEVER_STREAK) audio?.play('chime', { pitch: 1.18 })
    } else {
      audio?.play('ding')
    }
  }
  serveRef.current = serveItem

  // Desktop shortcuts: 1-6 serve menu items, R restocks every low item.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      if (pausedRef.current) return
      const activeEl = document.activeElement
      const tag = activeEl?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return
      if (document.querySelector('[role="dialog"]')) return
      const current = stateRef.current
      if (current.status !== 'playing') return
      const key = event.key.toLowerCase()
      if (key >= '1' && key <= '6') {
        const item = MENU[Number(key) - 1]
        if (!item) return
        event.preventDefault()
        serveRef.current?.(item.id)
      } else if (key === 'r') {
        event.preventDefault()
        const hasLow = MENU.some((item) => (current.stock[item.id] ?? 0) <= 2)
        if (!hasLow) {
          audio?.play('error')
          return
        }
        dispatch({ type: 'restockLow' })
        audio?.play('click')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [audio])

  const cfg =
    DIFFICULTY[state.status === 'playing' || state.status === 'over' ? state.difficulty : difficulty] ??
    DIFFICULTY.standard
  const fever = state.status === 'playing' && state.combo >= FEVER_STREAK
  const multiplier = multiplierFor(state.combo)
  const accuracy =
    state.served + state.missed === 0 ? 100 : Math.round((state.served / (state.served + state.missed)) * 100)
  const avgServeTime = state.served ? state.elapsed / state.served : 0
  const hasLowStock = MENU.some((item) => (state.stock[item.id] ?? 0) <= 2)
  const salesOnly = Math.max(0, state.score - state.tips)

  const start = () => {
    dispatch({ type: 'start', difficulty })
    audio?.play('start')
  }

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[14px] font-semibold text-ink/70">
            <Timer className="h-3 w-3 text-accent" />
            {Math.ceil(state.time)}s
          </span>
          <span className="font-mono text-[14px] uppercase tracking-[0.08em] text-muted/55">
            Kopi Kalsada POS · {cfg.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {state.combo > 0 && !fever && (
            <motion.span
              key={`combo-${state.combo}`}
              initial={reduce ? undefined : { scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 font-mono text-[13px] font-bold text-amber-800"
            >
              <Flame className="h-2.5 w-2.5" /> {state.combo} streak
            </motion.span>
          )}
          {fever && (
            <motion.span
              key="fever"
              initial={reduce ? undefined : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-2.5 py-1 font-mono text-[13px] font-black uppercase tracking-[0.06em] text-white shadow-[0_0_24px_rgba(249,115,22,0.7)]"
            >
              <Flame className={`h-3 w-3 ${reduce ? '' : 'animate-pulse'}`} /> {multiplier}x FEVER RUSH
            </motion.span>
          )}
          <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[14px] font-semibold text-white">
            {peso.format(state.score)}
          </span>
        </div>
      </div>

      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            fever
              ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'
              : 'bg-gradient-to-r from-amber-500 to-orange-600'
          }`}
          style={{ width: `${(state.time / state.roundSeconds) * 100}%` }}
        />
      </div>

      <div
        className={`grid gap-3 rounded-[16px] transition-shadow duration-300 lg:grid-cols-[0.95fr_1.05fr] ${
          fever ? 'shadow-[0_0_44px_-12px_rgba(249,115,22,0.8)] ring-2 ring-orange-400/55' : ''
        }`}
      >
        <div className="rounded-[14px] border border-line bg-[#141416] p-3 text-white">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[14px] uppercase tracking-[0.12em] text-white/45">Live orders</p>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[14px] text-white/50">
              {state.orders.length}/3
            </span>
          </div>

          <div className="mt-2 min-h-[190px] space-y-1.5">
            <AnimatePresence initial={false} mode="popLayout">
              {state.orders.map((order) => {
                const item = MENU.find((entry) => entry.id === order.item)
                const progress = Math.max(0, order.patience / order.max)
                return (
                  <motion.div
                    layout
                    key={order.id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                    transition={{ duration: 0.22 }}
                    className="rounded-[9px] border border-white/10 bg-white/[0.055] px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[14px] uppercase tracking-[0.1em] text-amber-400/80">
                          Ticket #{String(order.seq).padStart(3, '0')}
                        </p>
                        <p className="truncate text-[15px] font-semibold text-white/90">{item.name}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[14px] text-white/45">{peso.format(item.price)}</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                          progress < 0.3 ? 'bg-red-400' : progress < 0.6 ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {state.orders.length === 0 && (
              <div className="grid min-h-[190px] place-items-center rounded-[9px] border border-dashed border-white/10 text-center">
                <div>
                  <Coffee className="mx-auto h-5 w-5 text-white/20" />
                  <p className="mt-2 font-mono text-[14px] uppercase tracking-[0.1em] text-white/35">
                    {state.status === 'playing' ? 'Waiting for customers…' : 'Open the shift to take orders'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[14px] text-white/35">
            <span>
              Served <span className="text-white/70">{state.served}</span>
            </span>
            <span>
              Missed <span className="text-white/70">{state.missed}</span>
            </span>
            <span>
              Accuracy <span className="text-white/70">{accuracy}%</span>
            </span>
          </div>
        </div>

        <div className="rounded-[14px] border border-line bg-[#FAF7F1] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[14px] uppercase tracking-[0.12em] text-muted/60">Menu · tap or 1–6</p>
            <button
              type="button"
              onClick={() => {
                if (state.status !== 'playing' || paused) return
                if (!hasLowStock) {
                  audio?.play('error')
                  return
                }
                dispatch({ type: 'restockLow' })
                audio?.play('click')
              }}
              disabled={state.status !== 'playing' || paused || !hasLowStock}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 font-mono text-[12px] font-semibold uppercase tracking-[0.05em] transition disabled:cursor-not-allowed disabled:opacity-45 ${
                hasLowStock
                  ? 'border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-400'
                  : 'border-line bg-white text-muted/55'
              }`}
            >
              Restock low
              <kbd className="rounded border border-current/25 px-1 text-[10px]">R</kbd>
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {MENU.map((item, index) => {
              const stock = state.stock[item.id] ?? 0
              const Icon = item.icon
              const wanted = state.orders.some((order) => order.item === item.id)
              const floaters = state.floaters.filter((entry) => entry.item === item.id)
              const highlighted = wanted && stock > 0
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => serveItem(item.id)}
                  aria-label={
                    stock === 0
                      ? `Restock ${item.name} — press ${index + 1}`
                      : `Serve ${item.name}, ${stock} left in stock — press ${index + 1}`
                  }
                  className={`group relative min-h-[112px] touch-manipulation overflow-hidden rounded-[11px] border bg-white p-2.5 text-left transition-all active:scale-[0.98] ${
                    stock === 0
                      ? 'border-red-200 opacity-90 hover:border-red-300'
                      : highlighted
                        ? 'border-accent ring-2 ring-accent/40 shadow-[0_10px_24px_-14px_rgba(234,88,12,0.75)]'
                        : 'border-line hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_8px_18px_-12px_rgba(234,88,12,0.6)]'
                  }`}
                >
                  <span
                    className="absolute -right-4 -top-4 h-14 w-14 rounded-full opacity-15"
                    style={{ background: item.tint }}
                  />
                  <kbd className="absolute right-2 top-2 z-10 rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-muted/70">
                    {index + 1}
                  </kbd>
                  <span
                    className="grid h-7 w-7 place-items-center rounded-[8px] text-white"
                    style={{ background: item.tint }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <p className="truncate text-[14px] font-bold leading-tight text-ink">{item.name}</p>
                    {highlighted && (
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full bg-accent ${reduce ? '' : 'animate-ping'}`}
                        aria-hidden
                      />
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between">
                    <span className="font-mono text-[14px] text-muted/65">{peso.format(item.price)}</span>
                    <span className={`font-mono text-[14px] ${stock <= 2 ? 'text-amber-600' : 'text-muted/45'}`}>
                      {stock} left
                    </span>
                  </div>

                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                    <div
                      className={`h-full rounded-full ${stock <= 2 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, (stock / item.stock) * 100)}%` }}
                    />
                  </div>

                  {highlighted && (
                    <span className="mt-1 inline-flex items-center rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.05em] text-accent">
                      Match order
                    </span>
                  )}

                  {stock === 0 && (
                    <span className="arcade-stock-pulse absolute inset-x-1.5 bottom-1.5 rounded-full bg-red-600 px-1.5 py-1 text-center font-mono text-[13px] font-bold uppercase tracking-[0.04em] text-white">
                      Out — tap or press R
                    </span>
                  )}

                  {floaters.map((floater) => (
                    <span
                      key={floater.id}
                      className={`arcade-float pointer-events-none absolute right-2 z-20 whitespace-nowrap font-mono text-[13px] font-bold ${
                        floater.tone === 'tip'
                          ? 'top-12 text-rose-500'
                          : floater.tone === 'restock'
                            ? 'top-8 text-sky-600'
                            : 'top-8 text-emerald-600'
                      }`}
                    >
                      {floater.text}
                    </span>
                  ))}
                </button>
              )
            })}
          </div>

          <p className="mt-2 font-mono text-[14px] leading-relaxed text-muted/45">
            Match an active ticket to earn ₱. Chain 5 serves for 2x Fever Rush (+₱{TIP_AMOUNT} tip each); 8 in a row
            reaches 3x. Missed tickets reset the streak.
          </p>
        </div>
      </div>

      {state.status === 'idle' && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-[14px] bg-[#FAF7F1]/85 p-4 backdrop-blur-[3px]">
          <div className="max-w-[360px] text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-ink text-accent">
              <Coffee className="h-5 w-5" />
            </span>
            <h4 className="mt-2.5 text-[21px] font-extrabold tracking-[-0.02em] text-ink">Kopi Rush</h4>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">
              A {cfg.seconds}-second {cfg.label.toLowerCase()} rush. Tap a menu card or press 1–6 that matches a
              live ticket, press R to restock low items, and chain 5 serves for 2x Fever Rush with tips.
            </p>
            <button
              type="button"
              onClick={start}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[15px] font-semibold text-white transition hover:bg-[#c2410c]"
            >
              <Play className="h-3.5 w-3.5" /> Start shift
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {state.status === 'over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 grid place-items-center rounded-[14px] bg-ink/35 p-3 backdrop-blur-[3px]"
          >
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="w-full max-w-[320px] overflow-hidden rounded-[12px] border border-line bg-[#FFFDF8] shadow-[0_24px_50px_-20px_rgba(15,23,42,0.5)]"
            >
              <div className="border-b border-dashed border-line-strong px-4 pb-3 pt-4 text-center">
                <p className="font-mono text-[14px] uppercase tracking-[0.2em] text-muted/55">Kopi Kalsada POS</p>
                <p className="mt-1 text-[17px] font-extrabold tracking-[-0.01em] text-ink">SHIFT RECEIPT</p>
                <p className="mt-0.5 font-mono text-[14px] text-muted/50">
                  {cfg.label} · {state.roundSeconds}s speed challenge
                </p>
              </div>

              <div className="px-4 py-3 font-mono text-[13.5px]">
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Total sales</span>
                  <span className="font-semibold text-ink">{peso.format(salesOnly)}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Tips earned</span>
                  <span className="font-semibold text-rose-600">+{peso.format(state.tips)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between border-t border-dashed border-line-strong pt-1.5 pb-1">
                  <span className="font-semibold text-ink">Total earned</span>
                  <span className="text-[17px] font-extrabold text-ink">{peso.format(state.score)}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Orders served</span>
                  <span className="font-semibold text-ink">{state.served}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Best streak</span>
                  <span className="font-semibold text-ink">{state.bestStreak} in a row</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Avg serve time</span>
                  <span className="font-semibold text-ink">{avgServeTime.toFixed(1)}s</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Accuracy</span>
                  <span className="font-semibold text-ink">{accuracy}%</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-dashed border-line-strong pt-1.5">
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <Trophy className="h-3 w-3" /> High score
                  </span>
                  <span className="font-semibold text-ink">{Math.max(best, state.score)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 border-t border-dashed border-line-strong px-3 py-2.5">
                <button
                  type="button"
                  onClick={start}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent py-2.5 text-[14px] font-bold text-white transition hover:bg-[#c2410c]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Play again
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'reset' })}
                  aria-label="Close receipt"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-muted transition hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                aria-hidden
                className="h-2 w-full"
                style={{ background: 'repeating-linear-gradient(135deg, #FFFDF8 0 5px, transparent 5px 10px)' }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
