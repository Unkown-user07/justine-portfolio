import { useEffect, useState } from 'react'
import { GITHUB_FALLBACK, fetchGitHubData } from '../lib/github.js'

/**
 * Live GitHub profile + repositories, with instant local fallback.
 * Never throws: failures leave the fallback data on screen.
 */
export default function useGitHubData() {
  const [state, setState] = useState({
    status: 'loading',
    source: 'fallback',
    profile: GITHUB_FALLBACK.profile,
    repos: GITHUB_FALLBACK.repos,
  })

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    fetchGitHubData(controller.signal)
      .then((data) => {
        if (!active) return
        setState({ status: 'ready', source: 'live', ...data })
      })
      .catch(() => {
        if (!active) return
        setState((current) => ({ ...current, status: 'offline', source: 'fallback' }))
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return state
}
