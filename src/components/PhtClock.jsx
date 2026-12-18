import { useEffect, useState } from 'react'

function formatPht(date) {
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date)
  } catch {
    const utc8 = new Date(date.getTime() + 8 * 60 * 60 * 1000)
    return utc8.toISOString().slice(11, 19)
  }
}

/** Live Philippine Standard Time (UTC+8) with an availability status dot. */
export default function PhtClock({ className = '' }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <span
      className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-sm uppercase tracking-[0.1em] text-muted/85 ${className}`}
    >
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      <span>San Vicente, Matanao, Davao del Sur · Online</span>
      <span aria-hidden>·</span>
      <time dateTime={now.toISOString()} className="tabular-nums text-ink/85">
        {formatPht(now)} PHT
      </time>
    </span>
  )
}
