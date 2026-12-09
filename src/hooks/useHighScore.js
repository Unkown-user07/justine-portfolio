import { useCallback, useState } from 'react'

const PREFIX = 'arcade.highscore.'

function readScore(key) {
  try {
    const value = Number(window.localStorage.getItem(`${PREFIX}${key}`))
    return Number.isFinite(value) && value > 0 ? Math.round(value) : 0
  } catch {
    return 0
  }
}

/** Persists the best run for a game across reloads. */
export default function useHighScore(key) {
  const [best, setBest] = useState(() => readScore(key))

  const submit = useCallback(
    (score) => {
      if (!Number.isFinite(score)) return
      const value = Math.round(score)
      setBest((current) => {
        if (value <= current) return current
        try {
          window.localStorage.setItem(`${PREFIX}${key}`, String(value))
        } catch {
          /* ignore unavailable storage */
        }
        return value
      })
    },
    [key],
  )

  return [best, submit]
}
