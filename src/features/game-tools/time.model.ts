import { z } from 'zod'
export const stopped = { start: null, elapsed: 0, notified: false }
export const clockSchema = z.object({
  down: z.boolean(),
  seconds: z.string(),
  start: z.number().nullable(),
  elapsed: z.number().nonnegative(),
  notified: z.boolean(),
  sound: z.boolean(),
  haptic: z.boolean(),
})
export type Clock = z.infer<typeof clockSchema>
export function reading(c: Clock, now: number) {
  const elapsed = c.elapsed + (c.start === null ? 0 : Math.max(0, now - c.start))
  const remaining = Math.max(0, Number(c.seconds) * 1000 - elapsed)
  const ended = c.down && remaining === 0 && (c.start !== null || c.notified)
  return { elapsed, ended, seconds: c.down ? Math.ceil(remaining / 1000) : Math.floor(elapsed / 1000) }
}
export function format(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
