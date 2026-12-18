import { useEffect } from 'react'

// Shared lock state so stacked dialogs (e.g. palette over inspector) never
// restore body overflow too early or leave the scrollbar locked.
let lockCount = 0
let saved = null

export default function useBodyLock(locked) {
  useEffect(() => {
    if (!locked) return undefined
    const { body, documentElement } = document

    if (lockCount === 0) {
      saved = {
        overflow: body.style.overflow,
        paddingRight: body.style.paddingRight,
        overscrollBehavior: body.style.overscrollBehavior,
      }
      const scrollbar = window.innerWidth - documentElement.clientWidth
      body.style.overflow = 'hidden'
      body.style.overscrollBehavior = 'contain'
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    }
    lockCount += 1

    return () => {
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount === 0 && saved) {
        body.style.overflow = saved.overflow
        body.style.paddingRight = saved.paddingRight
        body.style.overscrollBehavior = saved.overscrollBehavior
        saved = null
      }
    }
  }, [locked])
}
