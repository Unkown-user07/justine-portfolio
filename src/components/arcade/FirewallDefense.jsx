import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Play, RotateCcw, ShieldCheck, Snowflake, Trophy } from 'lucide-react'

const THREATS = [
  { type: 'SQL Injection', short: 'SQLi', action: 'Sanitize', color: '#F59E0B', key: '1' },
  { type: 'XSS Payload', short: 'XSS', action: 'Escape HTML', color: '#FB923C', key: '2' },
  { type: '404 Error', short: '404', action: 'Patch Route', color: '#F87171', key: '3' },
  { type: 'Memory Leak', short: 'MEM', action: 'Free Memory', color: '#FBBF24', key: '4' },
]

const WAVE_STEP = 10
const COMBO_FULL = 8
const EMP_SECONDS = 4

const DIFFICULTY = {
  chill: { label: 'Chill', speed: 0.8, spawn: 1.25, breach: 9 },
  standard: { label: 'Standard', speed: 1, spawn: 1, breach: 12 },
  pro: { label: 'Pro', speed: 1.25, spawn: 0.78, breach: 15 },
}

function freshState(status = 'playing') {
  return {
    status,
    threats: [],
    particles: [],
    popups: [],
    score: 0,
    uptime: 100,
    wave: 1,
    combo: 0,
    comboMeter: 0,
    powerCharges: 0,
    empTime: 0,
    shield: false,
    shieldPulse: 0,
    spawnTimer: 0.9,
    shake: 0,
    elapsed: 0,
    seq: 1,
    killed: 0,
    hitFlash: 0,
    bossPending: false,
    hudTick: 0,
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

export default function FirewallDefense({
  audio,
  onHighScore,
  best = 0,
  paused = false,
  difficulty = 'standard',
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const stateRef = useRef(freshState('idle'))
  const sizeRef = useRef({ w: 600, h: 400 })
  const apiRef = useRef(null)
  const audioRef = useRef(audio)
  const submitRef = useRef(onHighScore)
  const pausedRef = useRef(paused)
  const difficultyRef = useRef(difficulty)
  const [hud, setHud] = useState({
    status: 'idle',
    score: 0,
    uptime: 100,
    wave: 1,
    combo: 0,
    comboMeter: 0,
    powerCharges: 0,
    empTime: 0,
    shield: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const reduce = useReducedMotion()
  const cfg = DIFFICULTY[difficulty] ?? DIFFICULTY.standard

  audioRef.current = audio
  submitRef.current = onHighScore
  pausedRef.current = paused
  difficultyRef.current = difficulty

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
        comboMeter: s.comboMeter,
        powerCharges: s.powerCharges,
        empTime: s.empTime,
        shield: s.shield,
      })
    }

    const popup = (x, y, text, color = '#FDE68A') => {
      const s = stateRef.current
      s.popups.push({ x, y, text, color, life: 1.05, max: 1.05, vy: -30 })
      if (s.popups.length > 40) s.popups.shift()
    }

    const burst = (x, y, color, count = 12, power = 1) => {
      const s = stateRef.current
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = (30 + Math.random() * 130) * power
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
      if (s.particles.length > 420) s.particles.splice(0, s.particles.length - 420)
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const width = Math.max(280, Math.round(rect.width))
      const height = Math.max(280, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      sizeRef.current = { w: width, h: height }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = () => {
      const s = stateRef.current
      const diff = DIFFICULTY[difficultyRef.current] ?? DIFFICULTY.standard
      const { w } = sizeRef.current

      // Every 3 waves a boss enters instead of a normal threat.
      if (s.bossPending && !s.threats.some((threat) => threat.boss)) {
        s.bossPending = false
        const zeroDay = s.wave % 6 === 0
        const maxHp = 4 + Math.floor(s.wave / 3) * 2
        s.threats.push({
          id: s.seq,
          boss: true,
          type: 'BOSS',
          short: zeroDay ? '0DAY' : 'DDOS',
          name: zeroDay ? 'Zero-Day Breach' : 'DDoS Swarm',
          action: 'Multi-hit',
          color: zeroDay ? '#E879F9' : '#F43F5E',
          key: '★',
          x: w / 2,
          y: -54,
          speed: (20 + s.wave * 2.2) * diff.speed,
          hp: maxHp,
          maxHp,
          w: Math.min(184, w - 28),
          h: 50,
        })
        s.seq += 1
        popup(w / 2, 92, `${zeroDay ? 'ZERO-DAY BREACH' : 'DDoS SWARM'} INCOMING`, zeroDay ? '#E879F9' : '#F43F5E')
        audioRef.current?.play('error')
        return
      }

      const template = THREATS[Math.floor(Math.random() * THREATS.length)]
      s.threats.push({
        ...template,
        id: s.seq,
        x: 58 + Math.random() * Math.max(40, w - 116),
        y: -26,
        speed: (38 + s.wave * 7 + Math.random() * 18) * diff.speed,
      })
      s.seq += 1
    }

    const endGame = () => {
      const s = stateRef.current
      s.status = 'over'
      s.shake = 0.6
      syncHud()
      submitRef.current?.(s.score)
      audioRef.current?.play('error')
    }

    const gainCombo = (s, x, y) => {
      s.combo += 1
      s.comboMeter += 1
      if (s.comboMeter >= COMBO_FULL) {
        s.comboMeter = 0
        s.powerCharges = Math.min(2, s.powerCharges + 1)
        popup(x, y, 'POWER-UP CHARGE READY!', '#FDE68A')
        audioRef.current?.play('chime', { pitch: 1.12 })
      }
    }

    const neutralize = (type, coords) => {
      const s = stateRef.current
      if (s.status !== 'playing') return

      let target = null
      let bossHit = null

      if (coords) {
        const boss = s.threats.find(
          (threat) =>
            threat.boss &&
            Math.abs(threat.x - coords.x) <= threat.w / 2 &&
            Math.abs(threat.y - coords.y) <= threat.h / 2 + 8,
        )
        if (boss) bossHit = boss
        else {
          target = s.threats.find(
            (threat) => !threat.boss && Math.abs(threat.x - coords.x) <= 58 && Math.abs(threat.y - coords.y) <= 24,
          )
        }
      } else {
        const candidates = s.threats.filter((threat) => !threat.boss && threat.type === type)
        candidates.sort((a, b) => b.y - a.y)
        target = candidates[0]
        if (!target) {
          const boss = s.threats.find((threat) => threat.boss)
          if (boss) bossHit = boss
        }
      }

      if (bossHit) {
        bossHit.hp -= 1
        burst(bossHit.x + (Math.random() - 0.5) * bossHit.w * 0.55, bossHit.y, bossHit.color, 10)
        if (bossHit.hp <= 0) {
          s.threats = s.threats.filter((threat) => threat.id !== bossHit.id)
          const bonus = 400 * s.wave
          s.score += bonus
          s.shake = Math.max(s.shake, 0.42)
          burst(bossHit.x, bossHit.y, bossHit.color, 58, 1.6)
          burst(bossHit.x, bossHit.y, '#FDE68A', 28, 1.3)
          burst(bossHit.x, bossHit.y, '#FFFFFF', 14, 1.1)
          popup(bossHit.x, bossHit.y - 14, `BOSS DOWN +${bonus}`, '#FDE68A')
          gainCombo(s, bossHit.x, bossHit.y - 38)
          audioRef.current?.play('win')
        } else {
          const hitPoints = Math.round(25 * s.wave)
          s.score += hitPoints
          popup(bossHit.x, bossHit.y - 28, `HIT ${bossHit.hp}/${bossHit.maxHp}`, bossHit.color)
          audioRef.current?.play('pop')
        }
        syncHud()
        return
      }

      if (!target) {
        audioRef.current?.play('error')
        return
      }

      s.threats = s.threats.filter((threat) => threat.id !== target.id)
      s.killed += 1
      gainCombo(s, target.x, target.y - 36)
      const points = Math.round(10 * s.wave * (1 + Math.floor(s.combo / 6)))
      s.score += points
      burst(target.x, target.y, target.color, 14)
      popup(target.x, target.y - 14, `+${points}${s.combo >= 3 ? ` x${s.combo}!` : ''}`, target.color)
      audioRef.current?.play('pop')

      if (s.killed % WAVE_STEP === 0) {
        s.wave += 1
        if (s.wave % 3 === 0) s.bossPending = true
        audioRef.current?.play('chime')
      }
      syncHud()
    }

    const activatePower = (kind) => {
      const s = stateRef.current
      if (s.status !== 'playing') return
      if (kind === 'shield' && s.shield) {
        audioRef.current?.play('error')
        return
      }
      if (s.powerCharges <= 0) {
        audioRef.current?.play('error')
        popup(sizeRef.current.w / 2, 112, 'NO POWER-UP CHARGE', '#94A3B8')
        return
      }
      if (kind === 'emp') {
        s.powerCharges -= 1
        s.empTime = EMP_SECONDS
        popup(sizeRef.current.w / 2, 96, 'EMP FREEZE · 4s', '#67E8F9')
        audioRef.current?.play('buzz')
      } else if (kind === 'shield') {
        s.powerCharges -= 1
        s.shield = true
        s.shieldPulse = 1
        popup(sizeRef.current.w / 2, 96, 'AUTO-PATCH SHIELD ONLINE', '#34D399')
        audioRef.current?.play('chime', { pitch: 1.15 })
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

    apiRef.current = { neutralize, start, reset, activatePower }

    const update = (dt) => {
      const s = stateRef.current
      const { w, h } = sizeRef.current
      if (pausedRef.current) return

      s.particles.forEach((particle) => {
        particle.x += particle.vx * dt
        particle.y += particle.vy * dt
        particle.vy += 90 * dt
        particle.vx *= 0.98
        particle.life -= dt
      })
      s.particles = s.particles.filter((particle) => particle.life > 0)

      s.popups.forEach((entry) => {
        entry.y += entry.vy * dt
        entry.vy *= 0.96
        entry.life -= dt
      })
      s.popups = s.popups.filter((entry) => entry.life > 0)

      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt)
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt)
      if (s.shieldPulse > 0) s.shieldPulse = Math.max(0, s.shieldPulse - dt)

      if (s.status !== 'playing') return
      s.elapsed += dt

      if (s.empTime > 0) {
        s.empTime = Math.max(0, s.empTime - dt)
        s.hudTick += dt
        if (s.hudTick >= 0.1 || s.empTime === 0) {
          s.hudTick = 0
          syncHud()
        }
      }

      const diff = DIFFICULTY[difficultyRef.current] ?? DIFFICULTY.standard
      s.spawnTimer -= dt
      if (s.spawnTimer <= 0 && s.threats.length < 14) {
        spawn()
        s.spawnTimer = (Math.max(0.42, 1.25 - s.wave * 0.07) + Math.random() * 0.35) * diff.spawn
      }

      const coreY = h - 48
      const speedFactor = s.empTime > 0 ? 0.32 : 1
      const survivors = []
      let breachLoss = 0
      let shieldUsed = false

      s.threats.forEach((threat) => {
        threat.y += threat.speed * speedFactor * dt
        if (threat.boss) {
          const half = threat.w / 2 + 6
          threat.x = Math.max(half, Math.min(w - half, threat.x))
        } else {
          threat.x = Math.max(54, Math.min(w - 54, threat.x))
        }
        const hitLine = coreY - (threat.boss ? 24 : 14)
        if (threat.y > hitLine) {
          if (s.shield) {
            s.shield = false
            s.shieldPulse = 0
            shieldUsed = true
            burst(threat.x, coreY, '#34D399', threat.boss ? 44 : 22, 1.3)
            popup(threat.x, coreY - 22, 'PATCHED!', '#34D399')
            audioRef.current?.play('chime', { pitch: 0.9 })
          } else {
            breachLoss += threat.boss ? 26 : diff.breach
            burst(threat.x, coreY, '#F87171', threat.boss ? 42 : 18, 1.3)
          }
        } else {
          survivors.push(threat)
        }
      })

      if (breachLoss > 0) {
        s.threats = survivors
        s.uptime = Math.max(0, s.uptime - breachLoss)
        s.combo = 0
        s.comboMeter = 0
        s.shake = Math.max(s.shake, 0.5)
        s.hitFlash = 0.35
        popup(w / 2, coreY - 44, `-${breachLoss}% UPTIME`, '#F87171')
        audioRef.current?.play('buzz')
        syncHud()
        if (s.uptime <= 0) {
          endGame()
          return
        }
      } else if (shieldUsed) {
        s.threats = survivors
        syncHud()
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
        ctx.translate((Math.random() - 0.5) * 11 * s.shake, (Math.random() - 0.5) * 11 * s.shake)
      }

      const cx = w / 2
      const cy = h - 38
      const pulse = 0.5 + Math.sin(s.elapsed * 2.4) * 0.5
      const coreColor = s.uptime > 50 ? '#34D399' : s.uptime > 25 ? '#FBBF24' : '#F87171'

      if (s.hitFlash > 0) {
        ctx.fillStyle = `rgba(248,113,113,${s.hitFlash * 0.22})`
        ctx.fillRect(0, 0, w, h)
      }

      // EMP freeze tint.
      if (s.empTime > 0 && s.status === 'playing') {
        ctx.fillStyle = 'rgba(103,232,249,0.07)'
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = 'rgba(103,232,249,0.5)'
        ctx.lineWidth = 2
        ctx.strokeRect(1, 1, w - 2, h - 2)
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

      // Auto-patch shield ring.
      if (s.shield) {
        const shieldPulse = 0.5 + Math.sin(s.elapsed * 4) * 0.5
        ctx.save()
        ctx.strokeStyle = '#34D399'
        ctx.shadowColor = '#34D399'
        ctx.shadowBlur = 16
        ctx.lineWidth = 2
        ctx.setLineDash([7, 5])
        ctx.beginPath()
        ctx.arc(cx, cy, 72 + shieldPulse * 4 + s.shieldPulse * 10, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
        ctx.fillStyle = '#34D399'
        ctx.font = '700 8px ui-monospace, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('AUTO-PATCH SHIELD', cx, cy - 90)
      }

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

      // Threats and bosses.
      s.threats.forEach((threat) => {
        if (threat.boss) {
          const halfW = threat.w / 2
          const halfH = threat.h / 2
          ctx.save()
          ctx.shadowColor = threat.color
          ctx.shadowBlur = 24
          roundedRect(ctx, threat.x - halfW, threat.y - halfH, threat.w, threat.h, 12)
          ctx.fillStyle = 'rgba(30,18,32,0.96)'
          ctx.fill()
          ctx.strokeStyle = threat.color
          ctx.lineWidth = 2
          ctx.globalAlpha = 0.95
          ctx.stroke()
          ctx.restore()

          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillStyle = threat.color
          ctx.font = '800 12px ui-monospace, SFMono-Regular, monospace'
          ctx.fillText(threat.name.toUpperCase(), threat.x, threat.y - 11)
          ctx.fillStyle = 'rgba(255,255,255,0.55)'
          ctx.font = '7px ui-monospace, monospace'
          ctx.fillText('MULTI-HIT · CLICK OR PRESS 1–4', threat.x, threat.y + 3)

          const barW = threat.w - 28
          const barX = threat.x - barW / 2
          const barY = threat.y + halfH - 10
          roundedRect(ctx, barX, barY, barW, 5, 2.5)
          ctx.fillStyle = 'rgba(255,255,255,0.14)'
          ctx.fill()
          roundedRect(ctx, barX, barY, Math.max(3, barW * (threat.hp / threat.maxHp)), 5, 2.5)
          ctx.fillStyle = threat.color
          ctx.fill()
          return
        }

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

      // Particles.
      s.particles.forEach((particle) => {
        const alpha = Math.max(0, particle.life / particle.max)
        ctx.globalAlpha = alpha
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // Floating score popups.
      s.popups.forEach((entry) => {
        const alpha = Math.max(0, Math.min(1, entry.life / entry.max))
        ctx.globalAlpha = alpha
        ctx.fillStyle = entry.color
        ctx.font = '800 12px ui-monospace, SFMono-Regular, monospace'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(entry.text, entry.x, entry.y)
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
      if (hud.status !== 'playing' || pausedRef.current) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const activeEl = document.activeElement
      const tag = activeEl?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return
      if (document.querySelector('[role="dialog"]')) return
      const key = event.key.toLowerCase()
      if (key === 'q') {
        event.preventDefault()
        apiRef.current?.activatePower('emp')
        return
      }
      if (key === 'e') {
        event.preventDefault()
        apiRef.current?.activatePower('shield')
        return
      }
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

  const canEmp = hud.status === 'playing' && hud.powerCharges > 0 && hud.empTime <= 0
  const canShield = hud.status === 'playing' && hud.powerCharges > 0 && !hud.shield

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[13px] uppercase tracking-[0.08em] text-muted/55">
          Firewall Defense · {cfg.label}
        </p>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[13px] font-semibold text-ink/70">
            <ShieldCheck className="h-3 w-3 text-accent" /> Wave {hud.wave}
          </span>
          <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[13px] font-semibold text-white">
            {hud.score.toString().padStart(4, '0')} pts
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[14px] border border-[#2A2A2E] bg-[#141416]" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointer}
          className="block h-[380px] w-full touch-none sm:h-[420px]"
          role="img"
          aria-label="Firewall Defense arena. Tap falling threats or press 1 to 4 to neutralize them. Press Q for EMP freeze and E for Auto-Patch Shield."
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

        {hud.status === 'playing' && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
            <div className="rounded-[8px] border border-white/10 bg-black/35 px-2 py-1.5 backdrop-blur">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-white/45">Combo meter</p>
              <div className="mt-1 flex items-center gap-1.5">
                <div className="h-1.5 w-[92px] overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-[width] duration-200"
                    style={{ width: `${(hud.comboMeter / COMBO_FULL) * 100}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-amber-300">
                  {hud.comboMeter}/{COMBO_FULL}
                </span>
                {hud.combo >= 3 && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-amber-300">
                    {hud.combo} CHAIN
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {hud.powerCharges > 0 && (
                <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-amber-300">
                  {hud.powerCharges} power charge{hud.powerCharges > 1 ? 's' : ''}
                </span>
              )}
              {hud.empTime > 0 && (
                <span className="rounded-full border border-cyan-400/40 bg-cyan-400/15 px-2 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-cyan-300">
                  EMP {hud.empTime.toFixed(1)}s
                </span>
              )}
              {hud.shield && (
                <span className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-emerald-300">
                  Auto-patch active
                </span>
              )}
            </div>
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
              <div className="max-w-[350px] text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-amber-400/25 bg-amber-400/10 text-amber-300">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <h4 className="mt-3 text-[21px] font-extrabold tracking-[-0.02em] text-white">Firewall Defense</h4>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">
                  Threats fall toward production. Tap a node or press 1–4 to neutralize it. Click a falling threat
                  directly, or fill the combo meter to earn a power-up charge: EMP Freeze [Q] slows every threat, and
                  Auto-Patch Shield [E] absorbs the next breach. Every 3 waves a multi-hit boss enters.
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

      {/* Pinned defense hotkey buttons, directly beneath the arena. */}
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {THREATS.map((threat) => (
          <button
            key={threat.type}
            type="button"
            onClick={() => apiRef.current?.neutralize(threat.type)}
            disabled={hud.status !== 'playing'}
            aria-label={`${threat.action} ${threat.type} — key ${threat.key}`}
            className="group flex min-h-[58px] touch-manipulation items-center gap-2.5 rounded-[12px] border border-line bg-white px-3 py-2.5 text-left transition hover:border-accent/45 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] font-mono text-[14px] font-black text-white shadow-sm"
              style={{ background: threat.color }}
            >
              {threat.key}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-bold leading-tight text-ink">{threat.action}</span>
              <span className="block truncate font-mono text-[11.5px] text-muted/55">{threat.type}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Power-up nodes: click or press Q / E once a charge is banked. */}
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => apiRef.current?.activatePower('emp')}
          disabled={!canEmp}
          aria-label="Activate EMP Freeze — slows all threats for 4 seconds, key Q"
          className={`flex min-h-[58px] touch-manipulation items-center gap-2.5 rounded-[12px] border px-3 py-2.5 text-left transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${
            canEmp
              ? 'border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_22px_-8px_rgba(6,182,212,0.65)] hover:border-cyan-400'
              : 'border-line bg-white'
          }`}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-cyan-500/15 text-cyan-500">
            <Snowflake className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[14.5px] font-bold text-ink">
              EMP Freeze
              <kbd className="rounded border border-line bg-canvas px-1 font-mono text-[10.5px] font-semibold text-muted">
                Q
              </kbd>
            </span>
            <span className="block truncate font-mono text-[11.5px] text-muted/60">Slows all threats for 4s</span>
          </span>
          {hud.empTime > 0 ? (
            <span className="font-mono text-[12px] font-bold tabular-nums text-cyan-500">
              {hud.empTime.toFixed(1)}s
            </span>
          ) : hud.powerCharges > 0 ? (
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan-500 font-mono text-[11px] font-bold text-white">
              {hud.powerCharges}
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.05em] text-muted/45">
              Fill combo
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => apiRef.current?.activatePower('shield')}
          disabled={!canShield}
          aria-label="Activate Auto-Patch Shield — absorbs the next server hit, key E"
          className={`flex min-h-[58px] touch-manipulation items-center gap-2.5 rounded-[12px] border px-3 py-2.5 text-left transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${
            canShield
              ? 'border-emerald-400/60 bg-emerald-400/10 shadow-[0_0_22px_-8px_rgba(16,185,129,0.65)] hover:border-emerald-400'
              : 'border-line bg-white'
          }`}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-emerald-500/15 text-emerald-500">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[14.5px] font-bold text-ink">
              Auto-Patch Shield
              <kbd className="rounded border border-line bg-canvas px-1 font-mono text-[10.5px] font-semibold text-muted">
                E
              </kbd>
            </span>
            <span className="block truncate font-mono text-[11.5px] text-muted/60">Absorbs the next server hit</span>
          </span>
          {hud.shield ? (
            <span className="shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.05em] text-emerald-500">
              Active
            </span>
          ) : hud.powerCharges > 0 ? (
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500 font-mono text-[11px] font-bold text-white">
              {hud.powerCharges}
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.05em] text-muted/45">
              Fill combo
            </span>
          )}
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[13px] uppercase tracking-[0.06em] text-muted/45">
          Tap threats or use 1–4 · Q / E power-ups
        </p>
        <button
          type="button"
          onClick={() => apiRef.current?.reset()}
          className="inline-flex items-center gap-1 font-mono text-[13px] uppercase tracking-[0.05em] text-muted/50 transition hover:text-ink"
        >
          <RotateCcw className="h-2.5 w-2.5" /> Reset arena
        </button>
      </div>
    </div>
  )
}
