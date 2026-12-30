import { useEffect, useRef, useState } from 'react'
import { AppHaptics } from '../../lib/capacitor/haptics'
let audio: AudioContext | undefined
export function unlock() {
  try {
    audio ??= new AudioContext()
    void audio.resume().catch(() => {})
  } catch {
    /* optional */
  }
}
export function signal(sound: boolean, haptic: boolean) {
  if (haptic) void AppHaptics.success()
  if (!sound) return
  unlock()
  if (!audio) return
  try {
    const oscillator = audio.createOscillator(),
      gain = audio.createGain()
    oscillator.frequency.value = 740
    gain.gain.setValueAtTime(0.14, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start()
    oscillator.stop(audio.currentTime + 0.36)
  } catch {
    /* visual feedback remains available */
  }
}
export function useDraw() {
  const lock = useRef(false)
  const timer = useRef<number>(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function draw(commit: () => void, duration = 650) {
    if (lock.current) return
    lock.current = true
    commit()
    setBusy(true)
    timer.current = window.setTimeout(
      () => {
        lock.current = false
        setBusy(false)
      },
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 120 : duration,
    )
  }
  return { busy, draw }
}
