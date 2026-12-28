import { afterEach, describe, expect, it, vi } from 'vitest'
import { createId } from './createId'

afterEach(() => vi.unstubAllGlobals())

describe('createId', () => {
  const pattern = /^group-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
  it('uses native UUID when available', () => {
    expect(createId('group')).toMatch(pattern)
  })
  it('supports HTTP LAN environments without randomUUID', () => {
    const getRandomValues = crypto.getRandomValues.bind(crypto)
    vi.stubGlobal('crypto', { getRandomValues })
    const ids = Array.from({ length: 32 }, () => createId('group'))
    expect(ids.every(id => pattern.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
