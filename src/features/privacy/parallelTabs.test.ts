import { Capacitor } from '@capacitor/core'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { STORAGE_KEYS as K } from '../../lib/storage/storage.keys'

const games = [K.adedonhaSession, K.cidadeDormeSession, K.impostorDaPalavraSession,
  K.mimicaSession, K.nemFerrandoSession, K.pistaUnicaSession, K.quemSouEuSession,
  K.tabooSession, K.top10Session, K.ultimaPistaProgress]
const prefix = 'CapacitorStorage.'
const remaining = [K.locale, K.privacyNoticeVersion, K.firstRunGuideCompleted]
let queue: Promise<unknown>
const request = vi.fn((_name: string, run: () => unknown) => {
  const result = queue.then(run)
  queue = result.catch(() => {})
  return result
})

beforeEach(() => {
  localStorage.clear()
  queue = Promise.resolve()
  vi.stubEnv('DEV', false)
  vi.stubGlobal('navigator', { locks: { request } })
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  localStorage.clear()
})

// Independent module state, same origin. Do not deliver storage events:
// a suspended tab must still be fenced off when it resumes.
async function tab() {
  vi.resetModules()
  const { LocalPreferences } = await import('../../lib/capacitor/preferences')
  const privacy = await import('./privacy.service')
  await LocalPreferences.getJson(K.locale)
  return { ...LocalPreferences, ...privacy }
}

it.each(games)('never revives or overwrites %s after reset', async key => {
  const old = await tab()
  await old.setJson(key, 'old')
  const eraser = await tab()
  await eraser.clearGameplayData()
  await old.setJson(key, 'stale')
  expect(localStorage.getItem(prefix + key)).toBeNull()
  const fresh = await tab()
  await fresh.setJson(key, 'new')
  await old.remove(key)
  await eraser.setJson(key, 'late')
  await old.clearAllLocalData()
  expect(await (await tab()).getJson(key)).toBe('new')
})

it.each(['clearGameplayData', 'clearAllLocalData'] as const)('serializes queued writes around %s', async mode => {
  const writer = await tab()
  const eraser = await tab()
  for (const key of [...remaining, K.galeraResults, K.playerGroup, K.gameFavorites]) await writer.setJson(key, 'before')
  localStorage.setItem('CapacitorStorage.other.name', 'external')
  localStorage.setItem('other', 'external')
  await Promise.all([writer.setJson(games[0], 'early'), eraser[mode](), writer.setJson(games[1], 'late')])
  const fresh = await tab()
  for (const key of [...games, K.playerGroup, K.galeraResults, K.gameFavorites]) expect(await fresh.getJson(key)).toBeNull()
  for (const key of remaining) expect(await fresh.getJson(key)).toBe(mode === 'clearGameplayData' ? 'before' : null)
  expect(localStorage.getItem('CapacitorStorage.other.name')).toBe('external')
  expect(localStorage.getItem('other')).toBe('external')
  expect(request).toHaveBeenCalled()
})

it('keeps the native adapter independent of browser locks', async () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
  const store = await tab()
  await store.setJson(games[0], true)
  expect(await store.getJson(games[0])).toBe(true)
  await store.clearAllLocalData()
  expect(request).not.toHaveBeenCalled()
})

it.each(['pageshow', 'focus', 'storage'])('invalidates a suspended tab once on %s', async event => {
  const old = await tab()
  const { watchWebReset } = await import('../../lib/capacitor/webPreferences')
  const reset = vi.fn()
  const stop = watchWebReset(reset)
  try {
    window.dispatchEvent(new StorageEvent('storage', { key: 'another-app' }))
    expect(reset).not.toHaveBeenCalled()
    await (await tab()).clearAllLocalData()
    window.dispatchEvent(event === 'storage' ? new StorageEvent(event, { key: 'galerows.privacy.generation' }) : new Event(event))
    window.dispatchEvent(new Event('focus'))
    await old.setJson(K.playerGroup, 'late')
    expect(reset).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(prefix + K.playerGroup)).toBeNull()
  } finally { stop() }
})

it('does not delete anything when the generation cannot be persisted', async () => {
  const store = await tab()
  await store.setJson(K.playerGroup, 'before')
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new DOMException('quota', 'QuotaExceededError') })
  await expect(store.clearAllLocalData()).rejects.toMatchObject({ name: 'QuotaExceededError' })
  expect(await store.getJson(K.playerGroup)).toBe('before')
  await store.clearAllLocalData()
  expect(localStorage.getItem(prefix + K.playerGroup)).toBeNull()
})
