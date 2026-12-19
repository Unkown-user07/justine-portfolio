import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Loader2,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { LIVE_PROJECTS, PROFILE, SOCIALS, resolveLink } from '../data/content.js'
import { copyText } from '../lib/clipboard.js'
import { saveInquiry } from '../lib/inquiries.js'
import { SOCIAL_ICONS } from './ui.jsx'
import SplitReveal from './SplitReveal.jsx'
import AmbientAura from './AmbientAura.jsx'
import { useToast } from './Toast.jsx'

const PROJECT_TYPES = [
  'Full-Stack Web Application',
  'POS & Inventory System',
  'Mobile / Desktop App',
  'Python Automation',
  'Solar / Electrical Work',
  'Something else',
]

const EMPTY_FORM = { name: '', email: '', projectType: PROJECT_TYPES[0], message: '' }

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please add your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.'
  if (form.message.trim().length < 10) errors.message = 'Tell me a little more (10+ characters).'
  return errors
}

export default function ContactCTA() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const toast = useToast()
  const reduce = useReducedMotion()

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const copy = async (value, label) => {
    const copied = await copyText(value)
    toast(copied ? `${label} copied to clipboard` : `Copy blocked — ${value}`)
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setStatus('sending')
    try {
      await saveInquiry(form)
      setForm(EMPTY_FORM)
      setStatus('sent')
      toast('Inquiry saved — I’ll reply by email')
    } catch {
      setStatus('idle')
      toast('Could not save the inquiry — email me directly')
    }
  }

  const inputClass =
    'w-full rounded-[10px] border bg-[#FAF7F1] px-3 py-2.5 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-accent/60 focus:bg-white'
  const labelClass = 'mb-1 block font-mono text-sm font-semibold uppercase tracking-[0.1em] text-muted/85'

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative flex min-h-[100svh] snap-start flex-col justify-center py-24 scroll-mt-24"
    >
      <div className="isolate relative overflow-hidden rounded-[20px] border border-ink/30 bg-ink p-4 text-white shadow-[0_24px_60px_-30px_rgba(15,23,42,0.55)] sm:p-6 lg:p-7">
        <AmbientAura className="-z-10 opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-28 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] [background-size:26px_26px]"
        />

        <div className="relative grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-7">
          <div className="flex flex-col">
            <p className="inline-flex items-center gap-2 font-mono text-sm font-semibold uppercase tracking-[0.16em] text-accent">
              <Sparkles className="h-3 w-3" /> Contact &amp; hiring
            </p>
            <SplitReveal
              as="h2"
              id="contact-title"
              lines={["Let's build something", 'that keeps running.']}
              className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-5xl"
            />
            <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.08em] text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Open to hire · full-stack and technical roles
            </p>
            <p className="mt-3 max-w-[440px] text-base leading-relaxed text-white/85">
              Open to freelance builds, full-time roles, and electrical/solar work around San Vicente, Matanao, Davao del Sur. Tell me what
              needs to exist — I&apos;ll tell you how I&apos;d ship it.
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => copy(PROFILE.emailAddress, 'Email')}
                data-cursor="COPY"
                data-sound-hover
                className="group flex w-full items-center gap-2.5 rounded-[11px] border border-white/10 bg-white/[0.06] px-3 py-2.5 text-left transition hover:border-accent/50 hover:bg-white/[0.09]"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-accent">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-sm uppercase tracking-[0.12em] text-white/75">Email</span>
                  <span className="mt-0.5 block truncate text-[15px] font-semibold text-white/90">
                    {PROFILE.emailAddress}
                  </span>
                </span>
                <Copy className="h-3.5 w-3.5 shrink-0 text-white/70 transition group-hover:text-accent" />
              </button>

              <button
                type="button"
                onClick={() => copy(PROFILE.phone, 'Phone number')}
                data-cursor="COPY"
                data-sound-hover
                className="group flex w-full items-center gap-2.5 rounded-[11px] border border-white/10 bg-white/[0.06] px-3 py-2.5 text-left transition hover:border-accent/50 hover:bg-white/[0.09]"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-accent">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-sm uppercase tracking-[0.12em] text-white/75">Phone</span>
                  <span className="mt-0.5 block truncate text-[15px] font-semibold text-white/90">
                    {PROFILE.phone}
                  </span>
                </span>
                <Copy className="h-3.5 w-3.5 shrink-0 text-white/70 transition group-hover:text-accent" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <p className="font-mono text-sm uppercase tracking-[0.1em] text-white/75">Live systems</p>
              {LIVE_PROJECTS.map((project) => (
                <a
                  key={project.id}
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2 rounded-[10px] border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white/90 transition hover:border-emerald-400/50 hover:text-white"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="min-w-0 flex-1 truncate">{project.title}</span>
                  <span className="font-mono text-sm text-white/75">{project.deployHost}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/75 transition group-hover:text-emerald-300" />
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {SOCIALS.map((item) => {
                const Icon = SOCIAL_ICONS[item.id]
                return (
                  <a
                    key={item.id}
                    href={resolveLink(item.href, item.id === 'mail' ? PROFILE.email : PROFILE.github)}
                    target={item.id === 'mail' ? undefined : '_blank'}
                    rel="noreferrer noopener"
                    aria-label={item.label}
                    title={item.note ? `${item.label} — ${item.note}` : item.label}
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/85 transition hover:border-accent/50 hover:text-accent"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                )
              })}
              <a
                href={PROFILE.resume}
                download={PROFILE.resumeName}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-sm font-medium text-white/85 transition hover:border-accent/60 hover:text-white"
              >
                <Download className="h-3 w-3 text-accent" /> Resume
              </a>
            </div>

            <p className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-sm uppercase tracking-[0.08em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Available for work · Philippines (UTC+8)
            </p>
          </div>

          <div className="rounded-[16px] border border-white/10 bg-white p-3.5 text-ink shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)] sm:p-4">
            {status === 'sent' ? (
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <Check className="h-6 w-6" strokeWidth={2.5} />
                </span>
                <h3 className="mt-3 text-xl font-bold tracking-[-0.02em] text-ink md:text-2xl">Inquiry saved</h3>
                <p className="mt-1.5 max-w-[280px] text-[15px] leading-relaxed text-muted">
                  Thanks for reaching out. This demo stores the message in your browser — for a guaranteed reply, email{' '}
                  <a href={PROFILE.email} className="font-semibold text-accent hover:underline">
                    {PROFILE.emailAddress}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-4 rounded-full border border-line-strong px-3.5 py-2 text-[15px] font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
                >
                  Send another
                </button>
              </motion.div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15.5px] font-extrabold tracking-[-0.01em] text-ink">Start an inquiry</p>
                  <span className="inline-flex items-center gap-1 font-mono text-sm uppercase tracking-[0.06em] text-muted/75">
                    <ShieldCheck className="h-2.5 w-2.5 text-emerald-500" /> No spam
                  </span>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cta-name" className={labelClass}>
                      Name
                    </label>
                    <input
                      id="cta-name"
                      type="text"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      autoComplete="name"
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      className={`${inputClass} ${errors.name ? 'border-red-300' : 'border-line'}`}
                    />
                    {errors.name && <p className="mt-1 font-mono text-sm text-red-500">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="cta-email" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="cta-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`${inputClass} ${errors.email ? 'border-red-300' : 'border-line'}`}
                    />
                    {errors.email && <p className="mt-1 font-mono text-sm text-red-500">{errors.email}</p>}
                  </div>
                </div>

                <div className="mt-2.5">
                  <label htmlFor="cta-type" className={labelClass}>
                    Project type
                  </label>
                  <select
                    id="cta-type"
                    value={form.projectType}
                    onChange={(event) => update('projectType', event.target.value)}
                    className={`${inputClass} border-line cursor-pointer`}
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-2.5">
                  <label htmlFor="cta-message" className={labelClass}>
                    What do you need built?
                  </label>
                  <textarea
                    id="cta-message"
                    rows="4"
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder="A POS for a coffee shop, a Laravel portal, solar sizing…"
                    aria-invalid={Boolean(errors.message)}
                    className={`${inputClass} resize-none ${errors.message ? 'border-red-300' : 'border-line'}`}
                  />
                  {errors.message && <p className="mt-1 font-mono text-sm text-red-500">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  data-sound-hover
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-2.5 text-[15px] font-semibold text-white transition hover:bg-ink-soft disabled:cursor-wait disabled:opacity-70"
                >
                  {status === 'sending' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  ) : (
                    <Send className="h-3.5 w-3.5 text-accent" />
                  )}
                  {status === 'sending' ? 'Sending…' : 'Send inquiry'}
                </button>

                <p className="mt-2 flex items-center justify-between gap-2 font-mono text-sm uppercase tracking-[0.05em] text-muted/70">
                  <span>Stored locally · demo form</span>
                  <a href={`mailto:${PROFILE.emailAddress}`} className="inline-flex items-center gap-0.5 hover:text-accent">
                    Email directly <ArrowUpRight className="h-2 w-2" />
                  </a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
