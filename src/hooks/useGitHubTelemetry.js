import { useEffect, useState } from 'react'
import { PROFILE, REPOS } from '../data/content.js'

const FALLBACK_LANGUAGES = ['PHP', 'Blade', 'JavaScript', 'Python', 'HTML']

const FALLBACK = {
  repos: PROFILE.stats.repos,
  followers: PROFILE.stats.followers,
  stars: 0,
  languages: [...new Set(REPOS.map((repo) => repo.lang).filter(Boolean))],
  source: 'static',
}

/** Public GitHub data with a static fallback when the API is rate-limited or offline. */
export default function useGitHubTelemetry() {
  const [data, setData] = useState({ ...FALLBACK, languages: FALLBACK_LANGUAGES, loading: true })

  useEffect(() => {
    const controller = new AbortController()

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

        setData({
          repos: user.public_repos ?? FALLBACK.repos,
          followers: user.followers ?? FALLBACK.followers,
          stars,
          languages: languages.length ? languages : FALLBACK_LANGUAGES,
          source: 'live',
          loading: false,
        })
      } catch (error) {
        if (error.name === 'AbortError') return
        setData({ ...FALLBACK, languages: FALLBACK_LANGUAGES, loading: false })
      }
    }

    load()
    return () => controller.abort()
  }, [])

  return data
}
