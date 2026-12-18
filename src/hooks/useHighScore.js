import { useCallback, useRef, useState } from 'react'

const PREFIX = 'arcade.highscore.'
const STATS_PREFIX = 'arcade.stats.'

function readStats(key) {
  let best = 0
  let lastPlayed = null
  let plays = 0
  let lastScore = null

  try {
    const legacy = Number(window.localStorage.getItem(`${PREFIX}${key}`))
    if (Number.isFinite(legacy) && legacy > 0) best = Math.round(legacy)
  } catch {
    /* storage can be unavailable in private modes */
  }

  try {
    const raw = window.localStorage.getItem(`${STATS_PREFIX}${key}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        if (Number.isFinite(parsed.best)) best = Math.max(best, Math.round(parsed.best))
        if (Number.isFinite(parsed.lastPlayed)) lastPlayed = parsed.lastPlayed
        if (Number.isFinite(parsed.plays)) plays = parsed.plays
        if (Number.isFinite(parsed.lastScore)) lastScore = parsed.lastScore
      }
    }
  } catch {
    /* ignore corrupt stats */
  }

  return { best, lastPlayed, plays, lastScore }
}

/**
 * Persists the best run and last-played stats for a game across reloads.
 * Returns [best, submit, stats]. submit(score) returns true when the score
 * beats the previous best, so the shell can celebrate a new record.
 */
export default function useHighScore(key) {
  const initialRef = useRef(null)
  if (initialRef.current === null) initialRef.current = readStats(key)

  const bestRef = useRef(initialRef.current.best)
  const statsRef = useRef(initialRef.current)
  const [best, setBest] = useState(initialRef.current.best)
  const [stats, setStats] = useState(initialRef.current)

  const submit = useCallback(
    (score) => {
      if (!Number.isFinite(score)) return false
      const value = Math.max(0, Math.round(score))
      const previousBest = bestRef.current
      const isNewBest = value > previousBest
      const nextBest = Math.max(previousBest, value)
      const nextStats = {
        best: nextBest,
        lastPlayed: Date.now(),
        plays: (statsRef.current.plays || 0) + 1,
        lastScore: value,
      }

      bestRef.current = nextBest
      statsRef.current = nextStats
      setBest(nextBest)
      setStats(nextStats)

      try {
        window.localStorage.setItem(`${PREFIX}${key}`, String(nextBest))
        window.localStorage.setItem(`${STATS_PREFIX}${key}`, JSON.stringify(nextStats))
      } catch {
        /* ignore unavailable storage */
      }

      return isNewBest
    },
    [key],
  )

  return [best, submit, stats]
}
