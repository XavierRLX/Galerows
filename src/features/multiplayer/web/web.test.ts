import { describe, expect, it, vi } from 'vitest'
import { policy } from './policy'
import { webRoom } from './room'

describe('web room', () => {
  it('limits actual UTF-8 bytes, queued tasks and guest command rate', () => {
    const { Limits } = policy()
    const limits = new Limits()
    const text = '🃏'.repeat(4096)
    expect(limits.accept(text, 0, true)).toBe(text)
    expect(() => limits.accept(text + 'á', 0, true)).toThrow()
    expect(() => limits.accept('x', 8, true)).toThrow()
    expect(() => limits.accept(new ArrayBuffer(8), 0, true)).toThrow()
    for (let i = 1; i < 32; i++) limits.accept('x', 0, true)
    expect(() => limits.accept('x', 0, true)).toThrow()
  })

  it('keeps sequence after rejection and stops local actions on teardown', async () => {
    const render = vi.fn()
    const room = webRoom(true, render, vi.fn())
    await room.action('START_GAME')
    expect(render.mock.lastCall?.[0].error).toBeTruthy()
    await room.action('SELECT_GAME', { gameId: 'pista-unica' })
    expect(render.mock.lastCall?.[0].snapshot.roomState.selectedGameId).toBe('pista-unica')
    room.close()
    render.mockClear()
    await room.action('READY', { ready: true })
    expect(render).not.toHaveBeenCalled()
    expect(() => room.connect()).toThrow()
  })
})
