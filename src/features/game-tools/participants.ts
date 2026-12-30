import { z } from 'zod'
import { colors, randomIndex, shuffled, uid } from './rules'
export const entry = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  source: z.string().optional(),
})
export type Entry = z.infer<typeof entry>
export const team = entry.extend({ members: z.array(z.string()), captain: z.string().optional() })
export type Team = z.infer<typeof team>
export function entries(names: string[], offset = 0) {
  return names
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name, i) => ({ name, id: uid(), color: colors[(offset + i) % colors.length] }))
}
export function label(e: Entry, list: Entry[]) {
  const matches = list.filter((p) => p.name.trim().toLowerCase() === e.name.trim().toLowerCase())
  return matches.length > 1 ? e.name + ' (' + (matches.findIndex((p) => p.id === e.id) + 1) + ')' : e.name
}
export function distribute(
  list: Entry[],
  count: number,
  captains: boolean,
  names: string[],
  previous: Team[] = [],
) {
  if (
    count < 2 ||
    count > list.length ||
    !Number.isInteger(count) ||
    new Set(list.map((p) => p.id)).size !== list.length
  )
    throw RangeError()
  const teams: Team[] = entries(names.slice(0, count)).map((item, i) => ({
    ...item,
    name: previous[i]?.name || item.name,
    color: previous[i]?.color ?? item.color,
    members: [],
  }))
  shuffled(list).forEach((p, i) => teams[i % count].members.push(p.id))
  if (captains) for (const group of teams) group.captain = group.members[randomIndex(group.members.length)]
  return teams
}
export function move(teams: Team[], id: string, destination: string) {
  const source = teams.find((g) => g.members.includes(id))
  if (
    !source ||
    source.members.length < 2 ||
    source.id === destination ||
    !teams.some((g) => g.id === destination)
  )
    return teams
  return teams.map((g) =>
    g === source
      ? {
          ...g,
          members: g.members.filter((m) => m !== id),
          captain: g.captain === id ? g.members.find((m) => m !== id) : g.captain,
        }
      : g.id === destination
        ? { ...g, members: [...g.members, id] }
        : g,
  )
}
export function angle(index: number, count: number) {
  return 1440 - ((index + 0.5) * 360) / count
}
