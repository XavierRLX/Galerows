import { describe, it, expect } from 'vitest'
import { roll, flip, integer, nextNumber, randomIndex } from './rules'
import { angle, entries, distribute, move, label } from './participants'
import { format, reading, stopped } from './time.model'
import { fresh, standing, undo } from './score.model'
import { position, travel } from './board.model'
describe('Kit rules', () => {
  it('rolls once per die and totals the same faces', () => {
    const stream = [1, 3, 5]
    expect(roll(6, 3, () => stream.shift()!)).toEqual({ faces: 6, values: [2, 4, 6], total: 12 })
    for (const n of [4, 6, 8, 10, 12, 20, 100]) expect(roll(n, 1, (size) => size - 1).total).toBe(n)
  })
  it('maps the two coin indices', () => {
    expect(flip(() => 0)).toBe('heads')
    expect(flip(() => 1)).toBe('tails')
    expect(() => randomIndex(0)).toThrow()
  })
  it('uses inclusive bounds and samples only remaining positions', () => {
    expect(nextNumber(5, 5, [])).toBe(5)
    expect(nextNumber(-5, 2, [-2, -5, 1], (n) => n - 1)).toBe(2)
    const used: number[] = []
    for (let i = 0; i < 26; i++) used.push(nextNumber(0, 25, used)!)
    expect(new Set(used).size).toBe(26)
    expect(nextNumber(0, 25, used)).toBeNull()
    for (const bad of ['', ' ', '1.5', '1e3', '9999999', '-2']) expect(integer(bad)).toBeNull()
  })
  it('centers each selected sector at twelve o’clock', () => {
    for (let count = 2; count < 100; count++)
      for (let i = 0; i < count; i++)
        expect(Math.floor((((360 - (angle(i, count) % 360)) % 360) * count) / 360)).toBe(i)
  })
  const list = entries(['Ana', 'Ana', 'Jo', 'Li', 'Vi', 'Mi', 'Di'])
  it.each([
    [2, [4, 3]],
    [3, [3, 2, 2]],
  ] as const)('builds %i balanced teams with distinct identities', (n, sizes) => {
    const groups = distribute(list, n, true, ['A', 'B', 'C'])
    expect(groups.map((g) => g.members.length)).toEqual(sizes)
    expect(label(list[1], list)).toBe('Ana (2)')
    const changed = move(groups, groups[0].captain!, groups[1].id)
    for (const teams of [groups, changed]) {
      expect(teams.flatMap((g) => g.members).sort()).toEqual(list.map((e) => e.id).sort())
      for (const g of teams) expect(g.members).toContain(g.captain)
    }
    expect(() => distribute([list[0], list[0]], 2, true, ['A', 'B'])).toThrow()
  })
  it('derives elapsed time from timestamps and freezes when paused', () => {
    const c = { ...stopped, seconds: '60', down: true, sound: false, haptic: false, start: 100 }
    expect(reading(c, 20100).seconds).toBe(40)
    expect(reading(c, 61000)).toMatchObject({ ended: true, seconds: 0 })
    expect(reading({ ...c, start: null, elapsed: 20000 }, 80000).seconds).toBe(40)
    expect(format(reading({ ...c, down: false }, 65000).seconds)).toBe('00:01:04')
  })
  it('reopens a won game and preserves a tie on manual finish', () => {
    const s = {
      ...fresh,
      teams: false,
      draft: '',
      step: '1',
      goal: '10',
      started: true,
      list,
      moves: [9, 1].map((points) => ({ id: list[0].id, round: 1, points })),
    }
    expect(standing(s).ended).toBe(true)
    expect(standing({ ...s, ...undo(s) })).toMatchObject({ ended: false, leaders: [{ score: 9 }] })
    expect(standing({ ...s, manual: true, moves: [] }).leaders).toHaveLength(7)
  })
  it('maps a resized board and reverses erasing', () => {
    expect(position(new DOMRect(10, 20, 200, 240), 110, 140)).toEqual([500, 600])
    const brush = { erase: false, color: '#000000', size: 9, points: [] }
    const b = { ...brush, base: null, past: [brush, { ...brush, erase: true }], future: [] }
    const previous = { ...b, ...travel(b, false) }
    expect(previous.past).toHaveLength(1)
    expect({ ...previous, ...travel(previous, true) }).toEqual(b)
  })
})
