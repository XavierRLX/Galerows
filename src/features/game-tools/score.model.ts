import { z } from 'zod'
import { entry } from './participants'
export const scoreSchema = z.object({
  list: z.array(entry),
  teams: z.boolean(),
  draft: z.string(),
  step: z.string(),
  goal: z.string(),
  round: z.int().positive(),
  moves: z.array(z.object({ id: z.string(), points: z.int(), round: z.int() })),
  manual: z.boolean(),
  started: z.boolean(),
})
export type ScoreState = z.infer<typeof scoreSchema>
export const fresh = { moves: [], round: 1, manual: false }
export function standing(s: ScoreState) {
  const points = new Map<string, number>()
  for (const m of s.moves) points.set(m.id, (points.get(m.id) ?? 0) + m.points)
  const ranks = s.list.map((p) => ({ ...p, score: points.get(p.id) ?? 0 })).sort((a, b) => b.score - a.score)
  const leaders = ranks.filter((p) => p.score === ranks[0].score)
  const ended = s.manual || !!(s.goal && ranks.length && ranks[0].score >= Number(s.goal))
  return { ranks, leaders, ended }
}
export function undo(s: ScoreState) {
  if (s.manual) return { manual: false }
  const last = s.moves.at(-1)
  return { moves: s.moves.slice(0, -1), round: last?.round ?? 1 }
}
