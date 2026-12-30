import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { AppLifecycle } from '../../lib/capacitor/app'
import type { UltimaPistaPhase } from './ultimaPista.types'

export function useCasePrivacy(phase: UltimaPistaPhase, go: (phase: UltimaPistaPhase) => void) {
  const [armed, setArmed] = useState(false)
  useLayoutEffect(() => {
    if (!['privacy-gate', 'confirm', 'reset', 'unmark'].includes(phase)) return
    const timer = window.setTimeout(() => setArmed(true), 380)
    return () => {
      window.clearTimeout(timer)
      setArmed(false)
    }
  }, [phase])
  useLayoutEffect(() => {
    if (phase !== 'mediator-reading') return
    let active = true
    function cover() {
      if (active) flushSync(() => go('privacy-gate'))
    }
    function visibility() {
      if (document.hidden) cover()
    }
    const remove = AppLifecycle.onAppStateChange((visible) => {
      if (!visible) cover()
    })
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', cover)
    window.addEventListener('popstate', cover)
    window.addEventListener('blur', cover)
    return () => {
      active = false
      void remove.then((fn) => fn())
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', cover)
      window.removeEventListener('popstate', cover)
      window.removeEventListener('blur', cover)
    }
  }, [phase, go])
  return armed
}
