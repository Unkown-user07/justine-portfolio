import { useEffect, useState } from 'react'
import { PROFILE, REPOS } from '../data/content.js'

const FALLBACK_LANGUAGES = ['PHP', 'Blade', 'JavaScript', 'Python', 'HTML']
const CACHE_KEY = `gh:telemetry:${PROFILE.githubUser}:v1`
const CACHE_TTL = 10 * 60 * 1000
const REQUEST_TIMEOUT = 8000

const FALLBACK = {
  repos: PROFILE.stats.repos,
  followers: PROFILE.stats.followers,
  stars: 0,
  languages: [...new Set(REPOS.map((repo) => repo.lang).filter(Boolean))],
  source: 'static',
}

function readCache() {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.data || Date.now() - parsed.ts > CACHE_TTL) return null
    return parsed.data
  } catch {
    return null
  }
}

function writeCache(data) {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // Storage can be blocked; the live data still renders for this visit.
  }
}

/** Public GitHub data cached per session, with a static fallback when offline or rate-limited. */
export default function useGitHubTelemetry() {
  const [data, setData] = useState(() => {
    const cached = readCache()
    return cached
      ? { ...cached, source: 'cache', loading: false }
      : { ...FALLBACK, languages: FALLBACK_LANGUAGES, loading: true }
  })

  useEffect(() => {
    if (readCache()) return undefined

    const controller = new AbortController()
    let active = true
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)

    async function load() {
      try {
        const [userResponse, reposResponse] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.githubUser}`, { signal: controller.signal }),
          fetch(`https://api.github.com/users/${PROFILE.githubUser}/repos?per_page=100&sort=updated`, {
            signal: controller.signal,
          }),
        ])
        if (!userResponse.ok || !reposResponse.ok) throw new Error('GitHub request failed')

        const user = await userResponse.json()
        const repos = await reposResponse.json()
        if (!Array.isArray(repos)) throw new Error('Unexpected repos payload')

        const languageCounts = new Map()
        let stars = 0
        repos.forEach((repo) => {
          stars += repo.stargazers_count ?? 0
          if (repo.language) languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1)
        })
        const languages = [...languageCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([name]) => name)

        const next = {
          repos: user.public_repos ?? FALLBACK.repos,
          followers: user.followers ?? FALLBACK.followers,
          stars,
          languages: languages.length ? languages : FALLBACK_LANGUAGES,
          source: 'live',
        }
        writeCache(next)
        if (!active) return
        setData({ ...next, loading: false })
      } catch {
        if (!active) return
        setData({ ...FALLBACK, languages: FALLBACK_LANGUAGES, loading: false })
      } finally {
        clearTimeout(timeout)
      }
    }

    load()
    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [])

  return data
}
