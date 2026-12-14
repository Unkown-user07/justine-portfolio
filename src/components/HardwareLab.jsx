import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  BatteryCharging,
  Check,
  Download,
  Gauge,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  ScanLine,
  ShoppingCart,
  Sun,
  Zap,
} from 'lucide-react'
import { useToast } from './Toast.jsx'

const PRODUCTS = [
  { id: 'barako', name: 'Kapeng Barako 12oz', price: 65, stock: 8, low: 4 },
  { id: 'spanish', name: 'Spanish Latte 16oz', price: 110, stock: 3, low: 4 },
  { id: 'latte', name: 'Iced Latte 16oz', price: 95, stock: 6, low: 3 },
  { id: 'ensaymada', name: 'Ensaymada', price: 45, stock: 10, low: 4 },
  { id: 'water', name: 'Bottled Water', price: 25, stock: 2, low: 3 },
]

const APPLIANCES = [
  { id: 'led', name: 'LED lights', detail: '4 bulbs × 6 W', watts: 24, hours: 5, defaultOn: true },
  { id: 'fan', name: 'Electric fan', detail: 'Stand fan', watts: 60, hours: 6, defaultOn: true },
  { id: 'laptop', name: 'Laptop', detail: 'Charging + use', watts: 65, hours: 8, defaultOn: true },
  { id: 'router', name: 'Wi-Fi router', detail: 'Always on', watts: 10, hours: 24, defaultOn: true },
  { id: 'fridge', name: 'Inverter fridge', detail: 'Compressor duty cycle', watts: 150, hours: 8, defaultOn: false },
]

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })

function initialStock() {
  return Object.fromEntries(PRODUCTS.map((product) => [product.id, product.stock]))
}

function initialHours() {
  return Object.fromEntries(APPLIANCES.map((item) => [item.id, item.hours]))
}

function initialSelected() {
  return Object.fromEntries(APPLIANCES.map((item) => [item.id, item.defaultOn]))
}

function receiptText(receipt) {
  const line = '-'.repeat(34)
  return [
    'SMART INVENTORY & POS',
    'Sample receipt · demo only',
    line,
    `Order: ${receipt.id}`,
    `Date:  ${receipt.at}`,
    line,
    ...receipt.lines.map((entry) => `${entry.name}\n  ${entry.qty} × ${peso.format(entry.price)}   ${peso.format(entry.qty * entry.price)}`),
    line,
    `TOTAL: ${peso.format(receipt.total)}`,
    line,
    'Salamat! This is a portfolio demo.',
  ].join('\n')
}

function printReceipt(receipt) {
  const popup = window.open('', 'pos-receipt', 'width=420,height=640')
  if (!popup) return false
  popup.document.write(
    `<!doctype html><html><head><title>${receipt.id}</title><style>
      body{font:12px/1.6 ui-monospace,monospace;padding:24px;color:#141e30}
      h1{font-size:14px;letter-spacing:2px;margin:0 0 4px}
      .muted{color:#64748b}
      hr{border:0;border-top:1px dashed #cbd5e1;margin:12px 0}
      .row{display:flex;justify-content:space-between;gap:12px}
      .total{font-weight:700;font-size:14px}
    </style></head><body>
      <h1>SMART INVENTORY &amp; POS</h1>
      <div class="muted">Sample receipt · demo only</div>
      <hr/>
      <div class="row"><span>Order</span><span>${receipt.id}</span></div>
      <div class="row"><span>Date</span><span>${receipt.at}</span></div>
      <hr/>
      ${receipt.lines
        .map(
          (entry) =>
            `<div class="row"><span>${entry.name} × ${entry.qty}</span><span>${peso.format(entry.qty * entry.price)}</span></div>`,
        )
        .join('')}
      <hr/>
      <div class="row total"><span>TOTAL</span><span>${peso.format(receipt.total)}</span></div>
      <hr/>
      <div class="muted">Salamat! This is a portfolio demo.</div>
      <script>window.onload=()=>{window.print();}</script>
    </body></html>`,
  )
  popup.document.close()
  popup.focus()
  return true
}

function PosSimulator() {
  const [stock, setStock] = useState(initialStock)
  const [cart, setCart] = useState({})
  const [receipt, setReceipt] = useState(null)
  const toast = useToast()

  const lines = PRODUCTS.filter((product) => cart[product.id] > 0).map((product) => ({
    ...product,
    qty: cart[product.id],
  }))
  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  const units = lines.reduce((sum, line) => sum + line.qty, 0)
  const lowStock = PRODUCTS.filter((product) => stock[product.id] <= product.low)

  const addToCart = (id) => {
    if ((stock[id] ?? 0) <= 0) return
    setStock((current) => ({ ...current, [id]: current[id] - 1 }))
    setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))
    setReceipt(null)
  }

  const removeFromCart = (id) => {
    if (!cart[id]) return
    setStock((current) => ({ ...current, [id]: current[id] + 1 }))
    setCart((current) => {
      const next = { ...current, [id]: current[id] - 1 }
      if (!next[id]) delete next[id]
      return next
    })
    setReceipt(null)
  }

  const reset = () => {
    setStock(initialStock())
    setCart({})
    setReceipt(null)
  }

  const generateReceipt = () => {
    if (!lines.length) return
    setReceipt({
      id: `POS-${String(Date.now()).slice(-6)}`,
      at: new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }),
      lines: lines.map((line) => ({ name: line.name, qty: line.qty, price: line.price })),
      total,
    })
    toast('Sample receipt generated')
  }

  const downloadReceipt = () => {
    if (!receipt) return
    const blob = new Blob([receiptText(receipt)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${receipt.id}.txt`
    link.click()
    URL.revokeObjectURL(url)
    toast('Receipt downloaded')
  }

  const handlePrint = () => {
    if (!receipt) return
    const opened = printReceipt(receipt)
    toast(opened ? 'Print dialog opened' : 'Allow pop-ups to print the receipt')
  }

  return (
    <div>
      {lowStock.length > 0 && (
        <div
          role="status"
          className="mb-3 flex flex-wrap items-center gap-2 rounded-[10px] border border-amber-300/70 bg-amber-50 px-3 py-2 text-[14px] text-amber-900"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span className="font-semibold">
            {lowStock.length} low-stock {lowStock.length === 1 ? 'alert' : 'alerts'}:
          </span>
          <span className="text-amber-800/80">{lowStock.map((product) => product.name).join(' · ')}</span>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[14px] border border-line bg-[#FAF7F1] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.13em] text-muted/70">Store catalog</p>
            <span className="font-mono text-[12.5px] uppercase tracking-[0.08em] text-muted/50">Tap add to sell</span>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {PRODUCTS.map((product) => {
              const left = stock[product.id]
              const low = left <= product.low
              return (
                <div
                  key={product.id}
                  className="flex items-center gap-2 rounded-[10px] border border-line bg-white px-2.5 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold text-ink">{product.name}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[13px] text-muted/70">
                      {peso.format(product.price)}
                      <span className="text-muted/30">·</span>
                      <span className={low ? 'font-semibold text-amber-600' : ''}>
                        {left === 0 ? 'out of stock' : `${left} left`}
                      </span>
                    </p>
                  </div>
                  {low && left > 0 && (
                    <span className="hidden rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[7.5px] font-semibold uppercase tracking-[0.06em] text-amber-700 sm:inline">
                      Low
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    disabled={left === 0}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line-strong bg-white px-2.5 py-1.5 text-[13.5px] font-semibold text-ink transition hover:border-accent/60 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3 text-accent" /> Add
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col rounded-[14px] border border-line bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-[0.13em] text-muted/70">
              <ShoppingCart className="h-3 w-3" /> Cart
            </p>
            <span className="rounded-full bg-pill px-2 py-0.5 font-mono text-[13px] text-ink/60">
              {units} {units === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="mt-2.5 min-h-[126px] flex-1 space-y-1.5">
            {lines.length === 0 ? (
              <div className="flex h-full min-h-[126px] flex-col items-center justify-center rounded-[10px] border border-dashed border-line-strong text-center">
                <ScanLine className="h-5 w-5 text-muted/30" />
                <p className="mt-1.5 text-[14px] font-medium text-muted/70">Cart is empty</p>
                <p className="mt-0.5 font-mono text-[12.5px] text-muted/50">Add a product to test stock deduction</p>
              </div>
            ) : (
              lines.map((line) => (
                <div key={line.id} className="flex items-center gap-2 rounded-[9px] bg-[#FAF7F1] px-2 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-ink">{line.name}</p>
                    <p className="font-mono text-[12.5px] text-muted/60">
                      {line.qty} × {peso.format(line.price)}
                    </p>
                  </div>
                  <span className="font-mono text-[13.5px] font-semibold text-ink">{peso.format(line.qty * line.price)}</span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(line.id)}
                    aria-label={`Remove one ${line.name}`}
                    className="grid h-5 w-5 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-accent/50 hover:text-accent"
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="mt-2.5 border-t border-line pt-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[13px] uppercase tracking-[0.1em] text-muted/60">Total</span>
              <span className="text-[22px] font-extrabold tracking-[-0.03em] text-ink">{peso.format(total)}</span>
            </div>
            <button
              type="button"
              onClick={generateReceipt}
              disabled={!lines.length}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[14px] font-semibold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ReceiptText className="h-3.5 w-3.5 text-accent" />
              Generate receipt
            </button>
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 font-mono text-[12.5px] text-muted/60 transition hover:text-ink"
              >
                <RotateCcw className="h-2.5 w-2.5" /> Reset demo
              </button>
              <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted/40">No real sales</span>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {receipt && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-col gap-3 rounded-[14px] border border-dashed border-line-strong bg-[#FCFAF6] p-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 font-mono text-[13px] leading-relaxed text-muted">
                <p className="flex items-center gap-1.5 text-[12px] uppercase tracking-[0.12em] text-accent">
                  <Check className="h-2.5 w-2.5" /> Receipt ready · {receipt.id}
                </p>
                <p className="mt-1 truncate text-ink/80">
                  {receipt.lines.map((line) => `${line.qty}× ${line.name}`).join(', ')}
                </p>
                <p className="mt-0.5">
                  Total {peso.format(receipt.total)} · stock already deducted
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={downloadReceipt}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-3 py-2 text-[14px] font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
                >
                  <Download className="h-3 w-3" /> Download
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[14px] font-semibold text-white transition hover:bg-ink-soft"
                >
                  <Printer className="h-3 w-3 text-accent" /> Print
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SolarCalculator() {
  const [selected, setSelected] = useState(initialSelected)
  const [hours, setHours] = useState(initialHours)

  const results = useMemo(() => {
    const active = APPLIANCES.filter((item) => selected[item.id])
    const connectedW = active.reduce((sum, item) => sum + item.watts, 0)
    const dailyWh = active.reduce((sum, item) => sum + item.watts * hours[item.id], 0)
    const panelW = dailyWh ? Math.ceil(dailyWh / (4.5 * 0.75) / 50) * 50 : 0
    const inverterW = connectedW ? Math.ceil((connectedW * 1.25) / 100) * 100 : 0
    const batteryAh = dailyWh ? Math.ceil(dailyWh / (12 * 0.5 * 0.9) / 10) * 10 : 0
    return { active, connectedW, dailyWh, panelW, inverterW, batteryAh }
  }, [selected, hours])

  const toggle = (id) => setSelected((current) => ({ ...current, [id]: !current[id] }))
  const setUse = (id, value) => setHours((current) => ({ ...current, [id]: Number(value) }))
  const reset = () => {
    setSelected(initialSelected())
    setHours(initialHours())
  }

  const tiles = [
    { icon: Zap, label: 'Daily energy', value: `${results.dailyWh.toLocaleString()} Wh`, note: 'Wh/day' },
    { icon: Sun, label: 'Solar panels', value: `${results.panelW} W`, note: '4.5 peak sun h' },
    { icon: Gauge, label: 'Inverter', value: `${results.inverterW} W`, note: '25% headroom' },
    { icon: BatteryCharging, label: 'Battery bank', value: `${results.batteryAh} Ah`, note: '12 V · 1 day' },
  ]

  return (
    <div className="grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[14px] border border-line bg-[#FAF7F1] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.13em] text-muted/70">
            Appliance load
          </p>
          <span className="font-mono text-[12.5px] text-muted/50">{results.connectedW} W connected</span>
        </div>

        <div className="mt-2.5 space-y-1.5">
          {APPLIANCES.map((item) => {
            const on = selected[item.id]
            return (
              <div
                key={item.id}
                className={`rounded-[10px] border px-2.5 py-2 transition-colors ${
                  on ? 'border-line bg-white' : 'border-line/70 bg-white/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-label={`Include ${item.name}`}
                    onClick={() => toggle(item.id)}
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border transition ${
                      on ? 'border-accent bg-accent text-white' : 'border-line-strong bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[14px] font-semibold leading-tight ${on ? 'text-ink' : 'text-muted'}`}>
                      {item.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[12px] text-muted/55">
                      {item.detail} · {item.watts} W
                    </p>
                  </div>
                  <span className="font-mono text-[12.5px] text-muted/60">
                    {on ? `${hours[item.id]}h` : 'off'}
                  </span>
                </div>

                <div className={`mt-1.5 flex items-center gap-2 pl-6 ${on ? '' : 'pointer-events-none opacity-40'}`}>
                  <input
                    type="range"
                    min="1"
                    max="24"
                    step="1"
                    value={hours[item.id]}
                    onChange={(event) => setUse(item.id, event.target.value)}
                    disabled={!on}
                    aria-label={`${item.name} daily usage hours`}
                    className="w-full cursor-pointer"
                    style={{ accentColor: '#f97316' }}
                  />
                  <span className="w-12 shrink-0 text-right font-mono text-[12px] text-muted/60">
                    {(item.watts * hours[item.id]).toLocaleString()} Wh
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 font-mono text-[12.5px] text-muted/60 transition hover:text-ink"
          >
            <RotateCcw className="h-2.5 w-2.5" /> Reset calculator
          </button>
          <span className="font-mono text-[12px] uppercase tracking-[0.05em] text-muted/40">Off-grid estimate</span>
        </div>
      </div>

      <div className="flex flex-col rounded-[14px] border border-line bg-white p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.13em] text-muted/70">System sizing</p>
          <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[12px] font-semibold text-accent">
            Live
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {tiles.map((tile) => {
            const Icon = tile.icon
            return (
              <div key={tile.label} className="rounded-[11px] border border-line bg-[#FAF7F1] p-2.5">
                <p className="flex items-center gap-1 font-mono text-[12px] uppercase tracking-[0.07em] text-muted/60">
                  <Icon className="h-2.5 w-2.5 text-accent" /> {tile.label}
                </p>
                <p className="mt-1 text-[22px] font-extrabold leading-none tracking-[-0.035em] text-ink">{tile.value}</p>
                <p className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.04em] text-muted/45">{tile.note}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-2.5 rounded-[10px] border border-line bg-[#FCFAF6] p-2.5">
          <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-muted/60">How it&apos;s sized</p>
          <p className="mt-1 font-mono text-[12.5px] leading-relaxed text-muted/75">
            Panel = {results.dailyWh.toLocaleString()} Wh ÷ (4.5 sun h × 0.75 losses). Battery = Wh ÷ (12 V × 0.5 DoD ×
            0.9 inverter). Inverter adds 25% headroom.
          </p>
        </div>

        <p className="mt-auto pt-2 font-mono text-[7.5px] leading-relaxed text-muted/45">
          Planning estimate only. Final sizing must be verified on site by a licensed electrical practitioner.
        </p>
      </div>
    </div>
  )
}

export default function HardwareLab() {
  const [tab, setTab] = useState('pos')
  const reduce = useReducedMotion()

  const tabs = [
    { id: 'pos', label: 'Live POS & Stock', icon: ScanLine },
    { id: 'solar', label: 'Off-Grid Solar & Load', icon: Sun },
  ]

  return (
    <section id="lab" aria-labelledby="lab-title" className="scroll-mt-24">
      <div className="mb-4">
        <p className="eyebrow text-[13px]">Hardware &amp; software lab</p>
        <h2
          id="lab-title"
          className="mt-1.5 text-[38px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[42px]"
        >
          Two disciplines, one workbench
        </h2>
        <p className="mt-1.5 max-w-[600px] text-[15.5px] leading-relaxed text-muted">
          I ship software that counts stock and wire solar systems that keep the lights on. Both are live demos — sell
          something, then size a panel array.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div
            className="flex w-full gap-1 rounded-full border border-line bg-[#FAF7F1] p-1 sm:w-auto"
            role="tablist"
            aria-label="Lab demos"
          >
            {tabs.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`lab-panel-${item.id}`}
                  id={`lab-tab-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-semibold transition-colors sm:flex-none ${
                    active ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-tab-pill"
                      className="absolute inset-0 rounded-full border border-line-strong bg-white shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    />
                  )}
                  <Icon className={`relative h-3.5 w-3.5 ${active ? 'text-accent' : ''}`} />
                  <span className="relative">{item.label}</span>
                </button>
              )
            })}
          </div>

          <span className="hidden items-center gap-1.5 font-mono text-[12.5px] uppercase tracking-[0.1em] text-muted/50 sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Interactive demo
          </span>
        </div>

        <div className="p-3.5 sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              id={`lab-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`lab-tab-${tab}`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {tab === 'pos' ? <PosSimulator /> : <SolarCalculator />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
