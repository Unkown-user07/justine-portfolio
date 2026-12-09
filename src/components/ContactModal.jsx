import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, CornerDownLeft, Loader2, Mail, X } from 'lucide-react'
import { PROFILE } from '../data/content.js'
import { saveInquiry } from '../lib/inquiries.js'
import { copyText } from '../lib/clipboard.js'
import useDialog from '../hooks/useDialog.js'
import { IconBadge } from './ui.jsx'
import { useToast } from './Toast.jsx'

const PROJECT_TYPES = [
  'Full-Stack Web Application',
  'POS & Inventory System',
  'Mobile / Desktop App',
  'Python Automation',
  'Solar / Electrical Installation',
  'Something else',
]

const EMPTY = { name: '', email: '', projectType: PROJECT_TYPES[0], message: '' }

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Tell me what to call you.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'A reachable email, please.'
  if (values.message.trim().length < 10) errors.message = 'A sentence or two about the build.'
  return errors
}

const fieldClass =
  'w-full rounded-[11px] border bg-[#FCFBF8] px-3 py-2.5 text-[12.5px] text-ink placeholder:text-muted/50 transition-colors focus:bg-white focus:outline-none'

export default function ContactModal({ open, onClose }) {
  const reduce = useReducedMotion()
  const toast = useToast()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [saved, setSaved] = useState(null)
  const panelRef = useDialog(open, onClose)

  useEffect(() => {
    if (open) return
    const reset = window.setTimeout(() => {
      setValues(EMPTY)
      setErrors({})
      setStatus('idle')
      setSaved(null)
    }, 320)
    return () => window.clearTimeout(reset)
  }, [open])

  const update = (key) => (event) => {
    const { value } = event.target
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  async function handleCopyEmail() {
    const copied = await copyText(PROFILE.emailAddress)
    toast(copied ? 'Email copied to clipboard' : 'Copy blocked — select the email manually')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setStatus('saving')
    try {
      const record = await saveInquiry(values)
      setSaved(record)
      setStatus('sent')
      toast('Inquiry saved — I’ll reply soon.')
    } catch {
      setStatus('error')
      toast('Could not save the inquiry. Please try again.')
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="contact-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-ink/30 backdrop-blur-[4px]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="contact-panel"
            className="pointer-events-none fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-title"
              tabIndex={-1}
              className="pointer-events-auto relative max-h-[92svh] w-full max-w-[470px] overflow-y-auto overscroll-contain rounded-t-[24px] border border-line bg-white p-5 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.4)] focus:outline-none sm:rounded-[24px] sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <IconBadge icon={Mail} />
                  <div>
                    <h2 id="contact-title" className="text-[18px] font-extrabold tracking-[-0.03em] text-ink">
                      {status === 'sent' ? 'Message received' : "Let's build something"}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {status === 'sent' ? 'Saved to the inquiry inbox.' : 'Tell me about the system you need.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close contact form"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-ink/25 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {status === 'sent' ? (
                  <motion.div
                    key="success"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="py-6"
                  >
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                      <motion.span
                        initial={reduce ? undefined : { scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.08 }}
                      >
                        <Check className="h-6 w-6 text-emerald-600" strokeWidth={2.5} />
                      </motion.span>
                    </div>
                    <p className="mt-4 text-center text-[13px] leading-relaxed text-muted">
                      Thanks{saved?.name ? `, ${saved.name.split(' ')[0]}` : ''} — your inquiry is saved. I&apos;ll reply
                      to <span className="font-medium text-ink">{saved?.email}</span> soon.
                    </p>
                    <div className="mt-5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setValues(EMPTY)
                          setStatus('idle')
                        }}
                        className="flex-1 rounded-full border border-line-strong py-2.5 text-[12px] font-semibold text-ink transition hover:border-ink/30"
                      >
                        Send another
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-full bg-ink py-2.5 text-[12px] font-semibold text-white transition hover:bg-ink-soft"
                      >
                        Close
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={reduce ? undefined : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 space-y-3"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                          Name
                        </span>
                        <input
                          type="text"
                          name="name"
                          autoComplete="name"
                          data-autofocus
                          value={values.name}
                          onChange={update('name')}
                          placeholder="Maria Santos"
                          aria-invalid={Boolean(errors.name)}
                          className={`${fieldClass} ${errors.name ? 'border-red-300' : 'border-line focus:border-accent/60'}`}
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                          Email
                        </span>
                        <input
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={update('email')}
                          placeholder="you@company.com"
                          aria-invalid={Boolean(errors.email)}
                          className={`${fieldClass} ${errors.email ? 'border-red-300' : 'border-line focus:border-accent/60'}`}
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1.5 block font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                        What do you need?
                      </span>
                      <select
                        name="projectType"
                        value={values.projectType}
                        onChange={update('projectType')}
                        className={`${fieldClass} border-line focus:border-accent/60`}
                      >
                        {PROJECT_TYPES.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                        Project details
                        <span className="font-normal tracking-normal text-muted/60">{values.message.length}/600</span>
                      </span>
                      <textarea
                        name="message"
                        rows={4}
                        maxLength={600}
                        value={values.message}
                        onChange={update('message')}
                        placeholder="A short POS for a coffee shop, with stock tracking and daily reports…"
                        aria-invalid={Boolean(errors.message)}
                        className={`${fieldClass} resize-none leading-relaxed ${
                          errors.message ? 'border-red-300' : 'border-line focus:border-accent/60'
                        }`}
                      />
                    </label>

                    {(errors.name || errors.email || errors.message) && (
                      <p role="alert" className="text-[11px] font-medium text-red-500">
                        {errors.name || errors.email || errors.message}
                      </p>
                    )}

                    {status === 'error' && (
                      <p role="alert" className="text-[11px] font-medium text-red-500">
                        Could not save the inquiry — please try again.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'saving'}
                      className="group flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-[12.5px] font-semibold text-white transition hover:bg-ink-soft disabled:cursor-wait disabled:opacity-80"
                    >
                      {status === 'saving' ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                          Sending
                        </>
                      ) : (
                        <>
                          Send inquiry
                          <CornerDownLeft className="h-3.5 w-3.5 text-accent transition-transform group-hover:-translate-x-0.5" />
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted/60">
                      <span>Or email directly</span>
                      <span aria-hidden>·</span>
                      <a
                        href={PROFILE.email}
                        className="normal-case tracking-normal text-muted transition hover:text-accent"
                      >
                        {PROFILE.emailAddress}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        title="Copy email address"
                        className="grid h-5 w-5 place-items-center rounded-full border border-line text-muted transition hover:border-accent/50 hover:text-accent"
                      >
                        <Copy className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <a
                      href={PROFILE.phoneHref}
                      className="block text-center font-mono text-[9px] uppercase tracking-[0.08em] text-muted/60 transition hover:text-accent"
                    >
                      Or call {PROFILE.phone}
                    </a>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
