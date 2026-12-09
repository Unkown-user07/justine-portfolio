import { useEffect, useRef } from 'react'
import useBodyLock from './useBodyLock.js'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Only the top-most open dialog reacts to Escape / Tab.
const dialogStack = []

/**
 * Dialog behaviour for drawers and modals: body scroll lock, Escape to close,
 * a keyboard focus trap, initial focus and focus restoration on close.
 */
export default function useDialog(open, onClose) {
  const panelRef = useRef(null)
  const restoreRef = useRef(null)
  useBodyLock(open)

  useEffect(() => {
    if (!open) return

    const id = Symbol('dialog')
    dialogStack.push(id)
    restoreRef.current = document.activeElement

    const isTopMost = () => dialogStack[dialogStack.length - 1] === id

    const getFocusable = () => {
      const panel = panelRef.current
      if (!panel) return []
      return Array.from(panel.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0)
    }

    const onKeyDown = (event) => {
      if (!isTopMost()) return
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const panel = panelRef.current
      const nodes = getFocusable()
      if (!panel || nodes.length === 0) {
        event.preventDefault()
        panel?.focus()
        return
      }

      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement

      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    const timer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const target = panel.querySelector('[data-autofocus]') || getFocusable()[0] || panel
      target.focus?.()
    }, 80)

    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      window.clearTimeout(timer)
      const index = dialogStack.indexOf(id)
      if (index >= 0) dialogStack.splice(index, 1)
      const restore = restoreRef.current
      if (restore && typeof restore.focus === 'function' && document.contains(restore)) {
        restore.focus({ preventScroll: true })
      }
    }
  }, [open, onClose])

  return panelRef
}
