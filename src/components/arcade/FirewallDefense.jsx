import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Play, RotateCcw, ShieldCheck, Trophy } from 'lucide-react'

const THREATS = [
  { type: 'SQL Injection', short: 'SQLi', action: 'Sanitize', color: '#F59E0B', key: '1' },
  { type: 'XSS Payload', short: 'XSS', action: 'Escape HTML', color: '#FB923C', key: '2' },
  { type: '404 Error', short: '404', action: 'Patch Route', color: '#F87171', key: '3' },
  { type: 'Memory Leak', short: 'MEM', action: 'Free Memory', color: '#FBBF24', key: '4' },
]

const WAVE_STEP = 10

function freshState(status = 'playing') {
  return {
    status,
    threats: [],
    particles: [],
    score: 0,
    uptime: 100,
    wave: 1,
    combo: 0,
    spawnTimer: 0.8,
    shake: 0,
    elapsed: 0,
    seq: 1,
    killed: 0,
    hitFlash: 0,
  }
}

function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export default function FirewallDefense({ audio, onHighScore, best = 0 }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const stateRef = useRef(freshState('idle'))
  const sizeRef = useRef({ w: 600, h: 400 })
  const apiRef = useRef(null)
  const audioRef = useRef(audio)
  const submitRef = useRef(onHighScore)
  const [hud, setHud] = useState({ status: 'idle', score: 0, uptime: 100, wave: 1, combo: 0 })
  const [submitted, setSubmitted] = useState(false)
  const reduce = useReducedMotion()

  audioRef.current = audio
  submitRef.current = onHighScore

  // One canvas loop for the component's lifetime.
  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const syncHud = () => {
      const s = stateRef.current
      setHud({
        status: s.status,
        score: s.score,
        uptime: Math.max(0, Math.ceil(s.uptime)),
        wave: s.wave,
        combo: s.combo,
      })
    }

    const burst = (x, y, color, count = 12) => {
      const s = stateRef.current
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = 30 + Math.random() * 130
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.45,
          max: 0.9,
          color,
          size: 1 + Math.random() * 2.2,
        })
      }
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const width = Math.max(280, Math.round(rect.width))
      const height = Math.max(280, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { w: width, h: height }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = () => {
      const s = stateRef.current
      const template = THREATS[Math.floor(Math.random() * THREATS.length)]
      const { w } = sizeRef.current
      s.threats.push({
        ...template,
        id: s.seq,
        x: 58 + Math.random() * Math.max(40, w - 116),
        y: -26,
        speed: 38 + s.wave * 7 + Math.random() * 18,
      })
      s.seq += 1
    }

    const endGame = () => {
      const s = stateRef.current
      s.status = 'over'
      s.shake = 0.5
      syncHud()
      submitRef.current?.(s.score)
      audioRef.current?.play('error')
    }

    const neutralize = (type, coords) => {
      const s = stateRef.current
      if (s.status !== 'playing') return

      let target = null
      if (coords) {
        target = s.threats.find((threat) => Math.abs(threat.x - coords.x) <= 58 && Math.abs(threat.y - coords.y) <= 22)
      } else {
        const candidates = s.threats.filter((threat) => threat.type === type)
        candidates.sort((a, b) => b.y - a.y)
        target = candidates[0]
      }

      if (!target) {
        audioRef.current?.play('error')
        return
      }

      s.threats = s.threats.filter((threat) => threat.id !== target.id)
      s.combo += 1
      s.killed += 1
      s.score += Math.round(10 * s.wave * (1 + Math.floor(s.combo / 6)))
      burst(target.x, target.y, target.color, 14)
      audioRef.current?.play('pop')

      if (s.killed % WAVE_STEP === 0) {
        s.wave += 1
        audioRef.current?.play('chime')
      }
      syncHud()
    }

    const start = () => {
      stateRef.current = freshState('playing')
      setSubmitted(false)
      syncHud()
      audioRef.current?.play('start')
    }

    const reset = () => {
      stateRef.current = freshState('idle')
      setSubmitted(false)
      syncHud()
      audioRef.current?.play('click')
    }

    apiRef.current = { neutralize, start, reset }

    const update = (dt) => {
      const s = stateRef.current
      const { w, h } = sizeRef.current

      s.particles.forEach((particle) => {
        particle.x += particle.vx * dt
        particle.y += particle.vy * dt
        particle.vy += 90 * dt
        particle.vx *= 0.98
        particle.life -= dt
      })
      s.particles = s.particles.filter((particle) => particle.life > 0)
      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt)
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt)

      if (s.status !== 'playing') return
      s.elapsed += dt
      s.spawnTimer -= dt
      if (s.spawnTimer <= 0) {
        spawn()
        s.spawnTimer = Math.max(0.42, 1.25 - s.wave * 0.07) + Math.random() * 0.35
      }

      const coreY = h - 48
      const survivors = []
      let serverHit = false

      s.threats.forEach((threat) => {
        threat.y += threat.speed * dt
        threat.x = Math.max(54, Math.min(w - 54, threat.x))
        if (threat.y > coreY - 14) {
          serverHit = true
          burst(threat.x, coreY, '#F87171', 18)
        } else {
          survivors.push(threat)
        }
      })

      if (serverHit) {
        s.threats = survivors
        s.uptime = Math.max(0, s.uptime - 12)
        s.combo = 0
        s.shake = 0.45
        s.hitFlash = 0.35
        audioRef.current?.play('buzz')
        syncHud()
        if (s.uptime <= 0) {
          endGame()
          return
        }
      }
    }

    const draw = () => {
      const s = stateRef.current
      const { w, h } = sizeRef.current
      ctx.clearRect(0, 0, w, h)

      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#16161A')
      bg.addColorStop(1, '#0E0E10')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(255,255,255,0.035)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, h)
        ctx.stroke()
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath()
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(w, y + 0.5)
        ctx.stroke()
      }

      ctx.save()
      if (s.shake > 0) {
        ctx.translate((Math.random() - 0.5) * 9 * s.shake, (Math.random() - 0.5) * 9 * s.shake)
      }

      // Server core
      const cx = w / 2
      const cy = h - 38
      const pulse = 0.5 + Math.sin(s.elapsed * 2.4) * 0.5
      const coreColor = s.uptime > 50 ? '#34D399' : s.uptime > 25 ? '#FBBF24' : '#F87171'

      if (s.hitFlash > 0) {
        ctx.fillStyle = `rgba(248,113,113,${s.hitFlash * 0.22})`
        ctx.fillRect(0, 0, w, h)
      }

      ctx.save()
      ctx.shadowColor = coreColor
      ctx.shadowBlur = 22 + pulse * 14
      ctx.strokeStyle = coreColor
      ctx.globalAlpha = 0.55
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, 34 + pulse * 6, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      roundedRect(ctx, cx - 78, cy - 18, 156, 36, 9)
      ctx.fillStyle = 'rgba(20,20,22,0.96)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(52,211,153,0.5)'
      ctx.lineWidth = 1.2
      ctx.stroke()

      ctx.fillStyle = coreColor
      ctx.beginPath()
      ctx.arc(cx - 58, cy, 3.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#E5E7EB'
      ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('PRODUCTION SERVER', cx + 8, cy - 1)
      ctx.fillStyle = 'rgba(229,231,235,0.4)'
      ctx.font = '7px ui-monospace, monospace'
      ctx.fillText(`${s.uptime.toFixed(0)}% UPTIME · WAVE ${s.wave}`, cx + 8, cy + 10)

      // Threats
      s.threats.forEach((threat) => {
        ctx.save()
        ctx.shadowColor = threat.color
        ctx.shadowBlur = 14
        roundedRect(ctx, threat.x - 52, threat.y - 15, 104, 30, 8)
        ctx.fillStyle = 'rgba(24,24,27,0.95)'
        ctx.fill()
        ctx.strokeStyle = threat.color
        ctx.globalAlpha = 0.85
        ctx.lineWidth = 1.2
        ctx.stroke()
        ctx.restore()

        ctx.fillStyle = threat.color
        ctx.beginPath()
        ctx.arc(threat.x - 37, threat.y, 7, 0, Math.PI * 2)
        ctx.globalAlpha = 0.2
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.fillStyle = threat.color
        ctx.font = '700 8px ui-monospace, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(threat.key, threat.x - 37, threat.y + 0.5)

        ctx.fillStyle = '#F4F4F5'
        ctx.font = '700 10px ui-monospace, monospace'
        ctx.textAlign = 'left'
        ctx.fillText(threat.short, threat.x - 24, threat.y + 0.5)

        ctx.fillStyle = 'rgba(244,244,245,0.4)'
        ctx.font = '6.5px ui-monospace, monospace'
        ctx.fillText(threat.action.toUpperCase(), threat.x + 4, threat.y + 0.5)
      })

      // Particles
      s.particles.forEach((particle) => {
        const alpha = Math.max(0, particle.life / particle.max)
        ctx.globalAlpha = alpha
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      ctx.restore()

      if (s.status === 'idle') {
        ctx.fillStyle = 'rgba(20,20,22,0.28)'
        ctx.fillRect(0, 0, w, h)
      }
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(wrap)

    let raf = 0
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      update(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      apiRef.current = null
    }
  }, [])

  // Hotkeys only while playing and not typing into a field.
  useEffect(() => {
    const handler = (event) => {
      if (hud.status !== 'playing') return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const index = Number(event.key) - 1
      if (index < 0 || index >= THREATS.length) return
      event.preventDefault()
      apiRef.current?.neutralize(THREATS[index].type)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [hud.status])

  useEffect(() => {
    if (hud.status === 'over' && !submitted) {
      setSubmitted(true)
      onHighScore?.(hud.score)
    }
  }, [hud.status, hud.score, onHighScore, submitted])

  const handlePointer = (event) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const { w, h } = sizeRef.current
    const x = ((event.clientX - rect.left) / rect.width) * w
    const y = ((event.clientY - rect.top) / rect.height) * h
    apiRef.current?.neutralize(null, { x, y })
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-[14px] border border-[#2A2A2E] bg-[#141416]" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointer}
          className="block h-[380px] w-full touch-none sm:h-[420px]"
          role="img"
          aria-label="Firewall Defense arena. Tap falling threats or press 1 to 4 to neutralize them."
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="rounded-[8px] border border-white/10 bg-black/30 px-2.5 py-1.5 backdrop-blur">
            <p className="font-mono text-[14px] uppercase tracking-[0.1em] text-white/40">Server uptime</p>
            <div className="mt-1 flex items-center gap-1.5">
              <div className="h-1.5 w-[92px] overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-[width,background-color] duration-300 ${
                    hud.uptime > 50 ? 'bg-emerald-400' : hud.uptime > 25 ? 'bg-amber-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${hud.uptime}%` }}
                />
              </div>
              <span className="font-mono text-[14px] text-white/70">{hud.uptime}%</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-full border border-white/10 bg-black/30 px-2 py-1 font-mono text-[14px] text-amber-300 backdrop-blur">
              WAVE {hud.wave}
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-2 py-1 font-mono text-[14px] font-semibold text-white backdrop-blur">
              {hud.score.toString().padStart(4, '0')}
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-2 right-3 font-mono text-[14px] uppercase tracking-[0.1em] text-white/25">
          Click / tap · keys 1–4
        </div>

        {hud.combo >= 3 && hud.status === 'playing' && (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-1 font-mono text-[14px] font-bold text-amber-300">
            {hud.combo} CHAIN
          </div>
        )}

        <AnimatePresence>
          {hud.status === 'idle' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 grid place-items-center bg-[#141416]/55 p-4 backdrop-blur-[2px]"
            >
              <div className="max-w-[330px] text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-amber-400/25 bg-amber-400/10 text-amber-300">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <h4 className="mt-3 text-[21px] font-extrabold tracking-[-0.02em] text-white">Firewall Defense</h4>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">
                  Threats are falling toward production. Tap a node or press its hotkey to sanitize it before it hits the
                  server. Every 10 kills raises the wave multiplier.
                </p>
                <button
                  type="button"
                  onClick={() => apiRef.current?.start()}
                  className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-[15px] font-semibold text-[#1c1917] transition hover:bg-amber-400"
                >
                  <Play className="h-3.5 w-3.5" /> Start defense
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {hud.status === 'over' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 grid place-items-center bg-[#0E0E10]/70 p-4 backdrop-blur-[3px]"
            >
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="w-full max-w-[300px] rounded-[12px] border border-white/10 bg-[#1B1B1F] p-4 text-center"
              >
                <p className="font-mono text-[14px] uppercase tracking-[0.16em] text-red-400">Server breached</p>
                <p className="mt-1.5 text-[27px] font-extrabold tracking-[-0.03em] text-white">{hud.score} pts</p>
                <p className="mt-0.5 font-mono text-[14px] text-white/40">
                  Reached wave {hud.wave} · {hud.uptime}% uptime
                </p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-1 font-mono text-[14px] text-amber-300">
                  <Trophy className="h-2.5 w-2.5" /> Best {Math.max(best, hud.score)}
                </p>
                <button
                  type="button"
                  onClick={() => apiRef.current?.start()}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-500 py-2 text-[14px] font-semibold text-[#1c1917] transition hover:bg-amber-400"
                >
                  <RotateCcw className="h-3 w-3" /> Defend again
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {THREATS.map((threat) => (
          <button
            key={threat.type}
            type="button"
            onClick={() => apiRef.current?.neutralize(threat.type)}
            disabled={hud.status !== 'playing'}
            className="group flex items-center gap-2 rounded-[9px] border border-line bg-white px-2 py-1.5 text-left transition hover:border-accent/45 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              className="grid h-5 w-5 shrink-0 place-items-center rounded-[5px] font-mono text-[14px] font-bold text-white"
              style={{ background: threat.color }}
            >
              {threat.key}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold text-ink">{threat.action}</span>
              <span className="block truncate font-mono text-[14px] text-muted/50">{threat.type}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-1.5 flex items-center justify-between">
        <p className="font-mono text-[14px] uppercase tracking-[0.06em] text-muted/45">
          Tap threats or use hotkeys 1–4
        </p>
        <button
          type="button"
          onClick={() => apiRef.current?.reset()}
          className="inline-flex items-center gap-1 font-mono text-[14px] uppercase tracking-[0.05em] text-muted/50 transition hover:text-ink"
        >
          <RotateCcw className="h-2.5 w-2.5" /> Reset arena
        </button>
      </div>
    </div>
  )
}
