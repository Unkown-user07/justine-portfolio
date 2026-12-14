import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Briefcase, Command, Copy, Download, FolderGit2, Gamepad2, Home, Layers, Mail, MapPin, X } from 'lucide-react'
import { NAV_ITEMS, PROFILE, SOCIALS, resolveLink } from '../data/content.js'
import { copyText } from '../lib/clipboard.js'
import { ProfileImage, SOCIAL_ICONS, VerifiedCheck } from './ui.jsx'
import { useToast } from './Toast.jsx'

const NAV_ICONS = {
  home: Home,
  folder: FolderGit2,
  github: SOCIAL_ICONS.github,
  gamepad: Gamepad2,
  briefcase: Briefcase,
  layers: Layers,
  mail: Mail,
}

function SocialRow() {
  const reduce = useReducedMotion()
  return (
    <div className="flex items-center gap-2.5">
      {SOCIALS.map((item) => {
        const Icon = SOCIAL_ICONS[item.id]
        const label = item.note ? `${item.label} — ${item.note}` : item.label
        return (
          <motion.a
            key={item.id}
            href={resolveLink(item.href, item.id === 'mail' ? PROFILE.email : PROFILE.github)}
            target={item.id === 'mail' ? undefined : '_blank'}
            rel="noreferrer noopener"
            aria-label={label}
            title={label}
            whileHover={reduce ? undefined : { scale: 1.12, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-white/60 text-ink/70 transition-colors hover:border-accent hover:text-accent"
          >
            <Icon className="h-[15px] w-[15px]" />
          </motion.a>
        )
      })}
    </div>
  )
}

export function SidebarBody({ active, onNavigate, onClose, onOpenPalette }) {
  const toast = useToast()

  async function handleCopyEmail() {
    const copied = await copyText(PROFILE.emailAddress)
    toast(copied ? 'Email copied to clipboard' : 'Copy blocked — email shown in Contact')
  }

  return (
    <div className="flex min-h-full flex-col px-6 pb-6 pt-7">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-muted transition hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <div className="flex flex-col items-center text-center">
        <div className="group relative h-[88px] w-[88px]">
          <span className="absolute -inset-1 rounded-full bg-accent/0 ring-1 ring-line transition-all duration-300 group-hover:bg-accent/10 group-hover:ring-2 group-hover:ring-accent/60" />
          <ProfileImage
            alt={`Portrait of ${PROFILE.name}`}
            width="88"
            height="88"
            loading="eager"
            className="relative h-[88px] w-[88px] rounded-full border border-line object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
          />
          <span className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-full border-[2.5px] border-canvas bg-emerald-500">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
          </span>
        </div>

        <div className="mt-4 flex items-center gap-1.5">
          <h1 className="text-center text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            {PROFILE.name}
          </h1>
          <VerifiedCheck />
        </div>
        <p className="mt-1 font-mono text-[14px] text-muted">{PROFILE.handle}</p>
        <p className="mt-2 text-[14px] font-medium leading-snug text-muted/90">{PROFILE.roleShort}</p>
        <p className="mt-1.5 flex items-center justify-center gap-1 font-mono text-[13px] uppercase tracking-[0.05em] text-muted/60">
          <MapPin className="h-2.5 w-2.5 shrink-0" />
          {PROFILE.locationShort}
        </p>
      </div>

      <div className="mt-4 flex justify-center">
        <SocialRow />
      </div>

      <a
        href={PROFILE.resume}
        download={PROFILE.resumeName}
        className="group mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-white py-2.5 text-[15px] font-semibold text-ink transition-colors hover:border-accent/50 hover:text-accent"
      >
        <Download className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-y-0.5" />
        Download Resume
      </a>

      {onOpenPalette && (
        <button
          type="button"
          onClick={onOpenPalette}
          className="mt-2 flex w-full items-center justify-between gap-2 rounded-full border border-line bg-white px-3 py-2 font-mono text-[13px] font-semibold text-muted transition hover:border-accent/50 hover:text-accent"
        >
          <span className="inline-flex items-center gap-1.5">
            <Command className="h-3.5 w-3.5" /> Quick Jump
          </span>
          <span className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[12px]">⌘K</span>
        </button>
      )}

      <nav className="mt-6" aria-label="Primary">
        <p className="eyebrow mb-2.5 px-3 text-[13px] text-muted/60">Menu</p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.icon]
            const isActive = active === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate?.(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-[11px] px-3 py-[9px] text-left text-[16px] transition-colors duration-200 ${
                    isActive
                      ? 'nav-pill-active font-semibold text-ink'
                      : 'font-medium text-muted hover:bg-black/[0.035] hover:text-ink'
                  }`}
                >
                  <Icon
                    className={`h-[16px] w-[16px] transition-colors ${
                      isActive ? 'text-accent' : 'text-muted/80 group-hover:text-ink/70'
                    }`}
                    strokeWidth={2}
                  />
                  {item.label}
                  {isActive && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-accent"
                    />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto pt-6">
        <div className="rounded-[14px] border border-line bg-white/70 p-3.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-[13.5px] font-semibold uppercase tracking-[0.12em] text-ink/70">
              Available for work
            </span>
          </div>
          <p className="mt-2 text-[15px] leading-snug text-muted">Open to freelance builds and full-time roles.</p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-w-0 items-center gap-1 font-mono text-[14px] font-semibold text-accent hover:underline"
            >
              <span className="truncate">{PROFILE.handle}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title="Copy email address"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-accent/50 hover:text-accent"
            >
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Sidebar({ active, onNavigate, onOpenPalette }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[270px] overflow-y-auto border-r border-line bg-canvas lg:block">
      <SidebarBody active={active} onNavigate={onNavigate} onOpenPalette={onOpenPalette} />
    </aside>
  )
}
