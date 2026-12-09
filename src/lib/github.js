import { PROFILE, REPOS } from '../data/content.js'

const API = 'https://api.github.com'
const CACHE_KEY = `gh:${PROFILE.githubUser}:v2`
const CACHE_TTL = 10 * 60 * 1000
const REQUEST_TIMEOUT = 8000

const LANGUAGE_COLORS = {
  PHP: '#777BB4',
  Blade: '#F05340',
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  Python: '#3776AB',
  HTML: '#E34F26',
  CSS: '#1572B6',
  SCSS: '#C6538C',
  Vue: '#41B883',
  Java: '#B07219',
}

const FALLBACK_REPOS = REPOS.filter((repo) => !/^activity\d*$/i.test(repo.name))

export const GITHUB_FALLBACK = {
  profile: {
    displayName: PROFILE.name,
    login: PROFILE.githubUser,
    avatarUrl: null,
    repoCount: PROFILE.stats.repos,
    followers: PROFILE.stats.followers,
    following: 0,
    url: PROFILE.github,
    bio: null,
  },
  repos: FALLBACK_REPOS,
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
    /* storage disabled — live data still works for this page view */
  }
}

function colorsForLanguage(language, name) {
  if (language && LANGUAGE_COLORS[language]) return { lang: shortLang(language), color: LANGUAGE_COLORS[language] }
  const known = REPOS.find((repo) => repo.name.toLowerCase() === name.toLowerCase())
  if (known) return { lang: known.lang, color: known.color }
  return { lang: language || 'Code', color: '#64748B' }
}

function shortLang(language) {
  if (language === 'JavaScript') return 'JS'
  return language
}

function normalizeRepo(repo) {
  const { lang, color } = colorsForLanguage(repo.language, repo.name)
  return {
    name: repo.name,
    lang,
    color,
    url: repo.html_url,
    description: repo.description || null,
    stars: repo.stargazers_count ?? 0,
    updatedAt: repo.updated_at,
  }
}

function withTimeout(externalSignal) {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (externalSignal?.aborted) controller.abort()
  else externalSignal?.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, REQUEST_TIMEOUT)
  return {
    signal: controller.signal,
    dispose() {
      clearTimeout(timer)
      externalSignal?.removeEventListener('abort', abort)
    },
  }
}

async function getJSON(path, signal) {
  const response = await fetch(`${API}${path}`, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!response.ok) {
    const error = new Error(`GitHub request failed with ${response.status}`)
    error.status = response.status
    throw error
  }
  return response.json()
}

/**
 * Fetches the public profile and repositories for the configured GitHub user.
 * Falls back to verified local data when offline, rate-limited, or timed out.
 */
export async function fetchGitHubData(externalSignal) {
  const cached = readCache()
  if (cached) return cached

  const { signal, dispose } = withTimeout(externalSignal)
  try {
    // /rate_limit is free and does not consume quota: bail out quietly when the
    // unauthenticated hourly limit is spent instead of triggering a 403.
    const rate = await getJSON('/rate_limit', signal)
    const remaining = rate?.resources?.core?.remaining
    if (typeof remaining === 'number' && remaining < 2) {
      throw new Error('GitHub API rate limit reached')
    }

    const [user, repos] = await Promise.all([
      getJSON(`/users/${PROFILE.githubUser}`, signal),
      getJSON(`/users/${PROFILE.githubUser}/repos?per_page=100&sort=updated`, signal),
    ])

    const data = {
      profile: {
        displayName: user.name || PROFILE.name,
        login: user.login,
        avatarUrl: user.avatar_url,
        repoCount: user.public_repos,
        followers: user.followers,
        following: user.following,
        url: user.html_url,
        bio: user.bio || null,
      },
      repos: (Array.isArray(repos) ? repos : [])
        .filter((repo) => !repo.fork && !/^activity\d*$/i.test(repo.name))
        .map(normalizeRepo),
    }
    writeCache(data)
    return data
  } finally {
    dispose()
  }
}
