import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  SiPhp,
  SiLaravel,
  SiMysql,
  SiPostgresql,
  SiSqlite,
  SiSupabase,
  SiPython,
  SiJavascript,
  SiOpenjdk,
  SiHtml5,
  SiCss,
  SiGit,
  SiGithub,
  SiFacebook,
  SiReact,
  SiNextdotjs,
  SiExpress,
  SiPostman,
} from 'react-icons/si'
import { Linkedin, Mail, Sun } from 'lucide-react'
import { PROFILE } from '../data/content.js'

export const SOCIAL_ICONS = {
  github: SiGithub,
  linkedin: Linkedin,
  facebook: SiFacebook,
  mail: Mail,
}

export function TechIcon({ name }) {
  const key = name.toLowerCase()
  if (key.includes('html')) {
    return (
      <span className="inline-flex items-center gap-0.5">
        <SiHtml5 className="h-3.5 w-3.5 text-[#E34F26]" />
        <SiCss className="h-3.5 w-3.5 text-[#1572B6]" />
      </span>
    )
  }
  if (key.includes('react native')) return <SiReact className="h-3.5 w-3.5 text-[#61DAFB]" />
  if (key.includes('next')) return <SiNextdotjs className="h-3.5 w-3.5 text-ink" />
  if (key.includes('react')) return <SiReact className="h-3.5 w-3.5 text-[#61DAFB]" />
  if (key.includes('express')) return <SiExpress className="h-3.5 w-3.5 text-ink" />
  if (key.includes('postman')) return <SiPostman className="h-3.5 w-3.5 text-[#FF6C37]" />
  if (key.includes('supabase')) return <SiSupabase className="h-3.5 w-3.5 text-[#3FCF8E]" />
  if (key.includes('postgres')) return <SiPostgresql className="h-3.5 w-3.5 text-[#4169E1]" />
  if (key.includes('sqlite')) return <SiSqlite className="h-3.5 w-3.5 text-[#003B57]" />
  if (key.includes('mysql')) return <SiMysql className="h-3.5 w-3.5 text-[#4479A1]" />
  if (key.includes('laravel') || key.includes('blade')) return <SiLaravel className="h-3.5 w-3.5 text-[#FF2D20]" />
  if (key.includes('php')) return <SiPhp className="h-3.5 w-3.5 text-[#777BB4]" />
  if (key.includes('javascript')) return <SiJavascript className="h-3.5 w-3.5 text-[#B8A300]" />
  if (key.includes('java')) return <SiOpenjdk className="h-3.5 w-3.5 text-[#ED8B00]" />
  if (key.includes('python') || key.includes('automation')) return <SiPython className="h-3.5 w-3.5 text-[#3776AB]" />
  if (key.includes('git')) return <SiGit className="h-3.5 w-3.5 text-[#F05032]" />
  if (key.includes('pec') || key.includes('solar') || key.includes('wiring') || key.includes('electrical'))
    return <Sun className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
  if (key.includes('pos')) return <SiPhp className="h-3.5 w-3.5 text-[#777BB4]" />
  return <span className="h-1.5 w-1.5 rounded-full bg-accent" />
}

/** Small monospace tech tag used across cards and the drawer. */
export function TechTag({ children, tone = 'light' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[13.5px] font-medium tracking-tight ${
        tone === 'dark'
          ? 'border-white/10 bg-white/[0.06] text-white/80'
          : 'border-line bg-[#FAF7F1] text-muted'
      }`}
    >
      <TechIcon name={String(children)} />
      {children}
    </span>
  )
}

/** 28px orange rounded-square badge with a white glyph. */
export function IconBadge({ icon: Icon, className = '' }) {
  return (
    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-accent text-white ${className}`}>
      <Icon className="h-4 w-4" strokeWidth={2.1} />
    </span>
  )
}

export function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <IconBadge icon={Icon} />
        <div className="min-w-0">
          <h3 className="text-[14px] font-extrabold uppercase leading-none tracking-[0.09em] text-ink">{title}</h3>
          <p className="mt-1.5 text-[15px] leading-snug text-muted">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  )
}

export function VerifiedCheck({ className = 'h-[15px] w-[15px]' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Verified">
      <path
        d="M12 2.5l2.35 1.7 2.88-.18 1.15 2.64 2.34 1.7-.9 2.75.9 2.75-2.34 1.7-1.15 2.64-2.88-.18L12 21.5l-2.35-1.7-2.88.18-1.15-2.64-2.34-1.7.9-2.75-.9-2.75 2.34-1.7L6.77 4.02l2.88.18L12 2.5z"
        fill="#2F80ED"
      />
      <path d="M8.4 12.2l2.4 2.4 4.8-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Profile photo with a graceful fallback to the GitHub avatar. */
export function ProfileImage({ className = '', alt = `Portrait of ${PROFILE.name}`, ...rest }) {
  const [src, setSrc] = useState(PROFILE.avatar)

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setSrc((current) => (current === PROFILE.avatarFallback ? current : PROFILE.avatarFallback))}
      className={className}
      {...rest}
    />
  )
}

/** Bento card: 1px border, 20px radius, lifts -4px on hover with ambient shadow. */
export function BentoCard({ children, className = '', sectionId, as: Tag = 'section', ...rest }) {
  const reduce = useReducedMotion()
  const MotionTag = motion[Tag] || motion.section
  return (
    <MotionTag
      id={sectionId}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
      className={`card-surface card-hover flex min-w-0 flex-col scroll-mt-24 p-5 ${className}`}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}
