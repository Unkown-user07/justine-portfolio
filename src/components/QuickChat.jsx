import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, Loader2, Mail, MessageCircle, Phone, Send, X } from 'lucide-react'
import { PROFILE } from '../data/content.js'
import { copyText } from '../lib/clipboard.js'
import { saveInquiry } from '../lib/inquiries.js'
import { useToast } from './Toast.jsx'

const EMPTY = { name: '', email: '', projectType: 'Full-Stack Web Application', message: '' }

export default function QuickChat() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const [values, setValues] = useState(EMPTY)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const toast = useToast()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const copy = async (value, label) => {
    const copied = await copyText(value)
    toast(copied ? `${label} copied to clipboard` : `Copy blocked — ${value}`)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (values.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || values.message.trim().length < 10) {
      setError('Add your name, a valid email and a short message.')
      return
    }
    setError('')
    setStatus('sending')
    try {
      await saveInquiry(values)
      setStatus('sent')
      setValues(EMPTY)
      toast('Quick message saved — I will reply by email')
    } catch {
      setStatus('idle')
      setError('Could not save the message. Email me directly.')
    }
  }

  const inputClass =
    'w-full rounded-[10px] border border-line bg-canvas px-2.5 py-2 text-sm text-ink outline-none transition placeholder:text-muted/75 focus:border-accent/60'

  return (
    <div ref={rootRef} className="fixed bottom-4 right-4 z-[45] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="quick-chat"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            role="dialog"
            aria-label="Quick message and direct contact"
            className="glass-panel mb-3 w-[min(92vw,350px)] overflow-hidden rounded-[20px] p-3.5 shadow-[0_26px_70px_-30px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-semibold uppercase tracking-[0.12em] text-accent">
                  Quick message
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-ink">Hire me or ask a question</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quick message"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2.5 grid gap-1.5">
              <button
                type="button"
                onClick={() => copy(PROFILE.emailAddress, 'Email')}
                data-cursor="COPY"
                className="group flex w-full items-center gap-2 rounded-[10px] border border-line bg-white/50 px-2.5 py-2 text-left transition hover:border-accent/50"
              >
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{PROFILE.emailAddress}</span>
                <Copy className="h-3.5 w-3.5 shrink-0 text-muted/85 group-hover:text-accent" />
              </button>
              <button
                type="button"
                onClick={() => copy(PROFILE.phone, 'Phone number')}
                data-cursor="COPY"
                className="group flex w-full items-center gap-2 rounded-[10px] border border-line bg-white/50 px-2.5 py-2 text-left transition hover:border-accent/50"
              >
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{PROFILE.phone}</span>
                <Copy className="h-3.5 w-3.5 shrink-0 text-muted/85 group-hover:text-accent" />
              </button>
            </div>

            {status === 'sent' ? (
              <div className="mt-2.5 flex items-center gap-2 rounded-[10px] border border-emerald-300 bg-emerald-50 p-2.5 text-sm text-emerald-800">
                <Check className="h-4 w-4 shrink-0" /> Message saved. I&apos;ll reply to your email.
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-2.5 grid gap-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={values.name}
                    onChange={(event) => setValues((v) => ({ ...v, name: event.target.value }))}
                    placeholder="Name"
                    aria-label="Your name"
                    autoComplete="name"
                    className={inputClass}
                  />
                  <input
                    type="email"
                    value={values.email}
                    onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
                    placeholder="Email"
                    aria-label="Your email"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows="3"
                  value={values.message}
                  onChange={(event) => setValues((v) => ({ ...v, message: event.target.value }))}
                  placeholder="What do you need built?"
                  aria-label="Message"
                  className={`${inputClass} resize-none`}
                />
                {error && <p className="text-sm font-medium text-red-500">{error}</p>}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-accent py-2.5 text-sm font-bold text-white transition hover:bg-[#D97706] disabled:opacity-70"
                >
                  {status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {status === 'sending' ? 'Sending…' : 'Send quick message'}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        whileHover={reduce ? undefined : { y: -3, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        aria-expanded={open}
        aria-label={open ? 'Close quick message' : 'Open quick message and contact'}
        className="ml-auto flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-bold text-white shadow-[0_18px_40px_-16px_rgba(249,115,22,0.9)]"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Hire Me'}</span>
      </motion.button>
    </div>
  )
}
