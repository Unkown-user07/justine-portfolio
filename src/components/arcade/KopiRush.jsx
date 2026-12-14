import { useEffect, useReducer } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Coffee, Cookie, CupSoda, Flame, Play, RotateCcw, Timer, Trophy, X } from 'lucide-react'

const ROUND_SECONDS = 45

const MENU = [
  { id: 'spanish', name: 'Spanish Latte', price: 120, stock: 8, icon: Coffee, tint: '#B45309' },
  { id: 'americano', name: 'Iced Americano', price: 95, stock: 8, icon: CupSoda, tint: '#7C5C46' },
  { id: 'macchiato', name: 'Caramel Macchiato', price: 135, stock: 6, icon: CupSoda, tint: '#C2410C' },
  { id: 'ensaymada', name: 'Ensaymada', price: 65, stock: 8, icon: Cookie, tint: '#D97706' },
]

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })

function initialStock() {
  return Object.fromEntries(MENU.map((item) => [item.id, item.stock]))
}

function makeOrder(item, id, seq) {
  const patience = 6.5 + Math.random() * 4
  return { id, item: item.id, patience, max: patience, seq }
}

function initialState() {
  return {
    status: 'idle',
    time: ROUND_SECONDS,
    orders: [],
    stock: initialStock(),
    score: 0,
    served: 0,
    missed: 0,
    combo: 0,
    bestCombo: 0,
    spawnIn: 1.2,
    floaters: [],
    nextOrder: 1,
    seq: 0,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'start': {
      const fresh = initialState()
      const orders = [
        makeOrder(MENU[0], 1, 1),
        makeOrder(MENU[2], 2, 2),
      ]
      return { ...fresh, status: 'playing', orders, nextOrder: 3, seq: 2 }
    }

    case 'tick': {
      if (state.status !== 'playing') return state
      const dt = action.dt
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
        keep.push(makeOrder(item, nextOrder + 1, seq + 1))
        nextOrder += 1
        seq += 1
        spawnIn = 1.3 + Math.random() * 1.1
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

      const order = state.orders[orderIndex]
      const item = MENU.find((entry) => entry.id === action.item)
      const combo = state.combo + 1
      const multiplier = combo >= 6 ? 3 : combo >= 3 ? 2 : 1
      const earned = item.price * multiplier
      const seq = state.seq + 1

      return {
        ...state,
        orders: state.orders.filter((entry) => entry.id !== order.id),
        stock: { ...state.stock, [action.item]: state.stock[action.item] - 1 },
        score: state.score + earned,
        served: state.served + 1,
        combo,
        bestCombo: Math.max(state.bestCombo, multiplier),
        floaters: [...state.floaters.slice(-5), { id: seq, item: action.item, text: `+${peso.format(earned)}`, life: 1 }],
        seq,
      }
    }

    case 'restock': {
      const item = MENU.find((entry) => entry.id === action.item)
      return {
        ...state,
        stock: { ...state.stock, [action.item]: Math.max(item.stock, (state.stock[action.item] ?? 0) + 5) },
        floaters: [
          ...state.floaters.slice(-4),
          { id: state.seq + 1, item: action.item, text: 'Restocked', life: 0.9 },
        ],
        seq: state.seq + 1,
      }
    }

    case 'reset':
      return initialState()

    default:
      return state
  }
}

export default function KopiRush({ audio, onHighScore, best = 0 }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (state.status !== 'playing') return undefined
    const id = window.setInterval(() => dispatch({ type: 'tick', dt: 0.1 }), 100)
    return () => window.clearInterval(id)
  }, [state.status])

  // Submit once the round ends.
  useEffect(() => {
    if (state.status === 'over') onHighScore?.(state.score)
  }, [state.status, state.score, onHighScore])

  const multiplier = state.combo >= 6 ? 3 : state.combo >= 3 ? 2 : 1
  const accuracy = state.served + state.missed === 0 ? 100 : Math.round((state.served / (state.served + state.missed)) * 100)

  const start = () => {
    dispatch({ type: 'start' })
    audio?.play('start')
  }

  const serve = (item) => {
    if ((state.stock[item] ?? 0) <= 0) {
      dispatch({ type: 'restock', item })
      audio?.play('click')
      return
    }
    const hasOrder = state.orders.some((order) => order.item === item)
    if (!hasOrder) {
      audio?.play('error')
      return
    }
    dispatch({ type: 'serve', item })
    audio?.play('ding')
  }

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[9px] font-semibold text-ink/70">
            <Timer className="h-3 w-3 text-accent" />
            {Math.ceil(state.time)}s
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted/55">Kopi Kalsada POS</span>
        </div>

        <div className="flex items-center gap-2">
          {multiplier > 1 && (
            <motion.span
              key={multiplier}
              initial={reduce ? undefined : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 font-mono text-[8.5px] font-bold text-amber-800"
            >
              <Flame className="h-2.5 w-2.5" /> {multiplier}x COMBO
            </motion.span>
          )}
          <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold text-white">
            {peso.format(state.score)}
          </span>
        </div>
      </div>

      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600 transition-[width] duration-100 ease-linear"
          style={{ width: `${(state.time / ROUND_SECONDS) * 100}%` }}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[14px] border border-line bg-[#141416] p-3 text-white">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/45">Live orders</p>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[8px] text-white/50">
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
                        <p className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-amber-400/80">
                          Ticket #{String(order.seq).padStart(3, '0')}
                        </p>
                        <p className="truncate text-[11.5px] font-semibold text-white/90">{item.name}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[9.5px] text-white/45">{peso.format(item.price)}</span>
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
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">
                    {state.status === 'playing' ? 'Waiting for customers…' : 'Open the shift to take orders'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[8px] text-white/35">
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
          <div className="flex items-center justify-between">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/60">Menu · tap to serve</p>
            <span className="font-mono text-[8px] text-muted/40">Stock live</span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {MENU.map((item) => {
              const stock = state.stock[item.id] ?? 0
              const Icon = item.icon
              const floaters = state.floaters.filter((entry) => entry.item === item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => serve(item.id)}
                  aria-label={
                    stock === 0 ? `Restock ${item.name}` : `Serve ${item.name}, ${stock} left in stock`
                  }
                  className={`group relative overflow-hidden rounded-[11px] border bg-white p-2.5 text-left transition-all ${
                    stock === 0
                      ? 'border-red-200 opacity-90 hover:border-red-300'
                      : 'border-line hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_8px_18px_-12px_rgba(234,88,12,0.6)]'
                  }`}
                >
                  <span
                    className="absolute -right-4 -top-4 h-14 w-14 rounded-full opacity-15"
                    style={{ background: item.tint }}
                  />
                  <span
                    className="grid h-7 w-7 place-items-center rounded-[8px] text-white"
                    style={{ background: item.tint }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="mt-1.5 text-[10.5px] font-bold leading-tight text-ink">{item.name}</p>
                  <div className="mt-0.5 flex items-center justify-between">
                    <span className="font-mono text-[8.5px] text-muted/65">{peso.format(item.price)}</span>
                    <span className={`font-mono text-[8px] ${stock <= 2 ? 'text-amber-600' : 'text-muted/45'}`}>
                      {stock} left
                    </span>
                  </div>

                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                    <div
                      className={`h-full rounded-full ${stock <= 2 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, (stock / item.stock) * 100)}%` }}
                    />
                  </div>

                  {stock === 0 && (
                    <span className="arcade-stock-pulse absolute inset-x-1.5 bottom-1.5 rounded-full bg-red-600 px-1.5 py-1 text-center font-mono text-[6.5px] font-bold uppercase tracking-[0.04em] text-white">
                      Low stock — restock
                    </span>
                  )}

                  {floaters.map((floater) => (
                    <span
                      key={floater.id}
                      className="arcade-float pointer-events-none absolute right-2 top-8 font-mono text-[10px] font-bold text-emerald-600"
                    >
                      {floater.text}
                    </span>
                  ))}
                </button>
              )
            })}
          </div>

          <p className="mt-2 font-mono text-[7.5px] leading-relaxed text-muted/45">
            Match an active ticket to earn ₱. Serve 3 in a row for 2x, 6 for 3x. Missed tickets reset the streak.
          </p>
        </div>
      </div>

      {state.status === 'idle' && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-[14px] bg-[#FAF7F1]/85 p-4 backdrop-blur-[3px]">
          <div className="max-w-[340px] text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-ink text-accent">
              <Coffee className="h-5 w-5" />
            </span>
            <h4 className="mt-2.5 text-[16px] font-extrabold tracking-[-0.02em] text-ink">Kopi Rush</h4>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              A 45-second rush. Tap a menu card that matches a live ticket, keep stock topped up, and chain serves for
              combo multipliers.
            </p>
            <button
              type="button"
              onClick={start}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[11.5px] font-semibold text-white transition hover:bg-[#c2410c]"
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
              className="w-full max-w-[310px] overflow-hidden rounded-[12px] border border-line bg-[#FFFDF8] shadow-[0_24px_50px_-20px_rgba(15,23,42,0.5)]"
            >
              <div className="border-b border-dashed border-line-strong px-4 pb-3 pt-4 text-center">
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted/55">Kopi Kalsada POS</p>
                <p className="mt-1 text-[13px] font-extrabold tracking-[-0.01em] text-ink">SHIFT RECEIPT</p>
                <p className="mt-0.5 font-mono text-[7.5px] text-muted/50">45-second speed challenge</p>
              </div>

              <div className="px-4 py-3 font-mono text-[9.5px]">
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Total sales</span>
                  <span className="text-[13px] font-extrabold text-ink">{peso.format(state.score)}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Orders served</span>
                  <span className="font-semibold text-ink">{state.served}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Accuracy</span>
                  <span className="font-semibold text-ink">{accuracy}%</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-muted/60">Best combo</span>
                  <span className="font-semibold text-ink">{state.bestCombo}x</span>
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
                  className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink py-2 text-[10.5px] font-semibold text-white transition hover:bg-ink-soft"
                >
                  <RotateCcw className="h-3 w-3 text-accent" /> Play again
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'reset' })}
                  aria-label="Close receipt"
                  className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-muted transition hover:text-ink"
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
