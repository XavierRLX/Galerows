import { useEffect } from 'react'
import { AppLifecycle } from '../../lib/capacitor/app'
import { toolStore } from './store'
import { signal } from './feedback'
import { clockSchema, reading, stopped } from './time.model'
export const timerStore = toolStore('tempo', clockSchema, {
  ...stopped,
  down: true,
  seconds: '60',
  sound: true,
  haptic: true,
})
// Keep a single deadline while navigating the kit. Rendering ticks never trigger feedback.
export function useDeadline() {
  const { data, patch } = timerStore.useTool()
  useEffect(() => {
    if (!data.down || data.start === null || data.notified) return
    let handle: number
    function check() {
      clearTimeout(handle)
      const current = timerStore.get()
      if (document.hidden || current.start === null || !current.down || current.notified) return
      const result = reading(current, Date.now())
      if (result.ended) {
        void patch({ notified: true, start: null, elapsed: Number(current.seconds) * 1000 })
        signal(current.sound, current.haptic)
      } else
        handle = window.setTimeout(
          check,
          Math.min(1000 * Number(current.seconds) - result.elapsed, 2147483647),
        )
    }
    check()
    const listener = AppLifecycle.onAppStateChange((active) => {
      if (active) check()
    })
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(handle)
      document.removeEventListener('visibilitychange', check)
      void listener.then((remove) => remove())
    }
  }, [data, patch])
  return data.notified
}
