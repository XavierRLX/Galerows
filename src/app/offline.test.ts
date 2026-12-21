import { Capacitor } from '@capacitor/core'
import { afterEach, expect, it, vi } from 'vitest'
import { watchOffline, type OfflineState } from './offline'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function setup() {
  vi.stubEnv('DEV', false)
  vi.stubGlobal('isSecureContext', true)
  const scope = location.origin + '/'
  const worker = {
    scriptURL: scope + 'sw.js',
    state: 'activated',
    postMessage: vi.fn((_data, ports: MessagePort[]) => ports[0].postMessage({ state: 'ready' })),
  }
  const reg = Object.assign(new EventTarget(), { active: worker, scope, update: vi.fn() })
  const container = Object.assign(new EventTarget(), {
    register: vi.fn(async () => reg),
    getRegistration: vi.fn(async (): Promise<typeof reg | undefined> => undefined),
    controller: worker,
  })
  vi.stubGlobal('navigator', Object.assign(new EventTarget(), { serviceWorker: container, onLine: true }))
  const show = vi.fn<(state: OfflineState) => void>()
  return { reg, worker, container, show }
}

it.each(['native', 'dev', 'insecure'])('does not access registrations in %s', mode => {
  const { container, show } = setup()
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(mode === 'native')
  vi.stubEnv('DEV', mode === 'dev')
  vi.stubGlobal('isSecureContext', mode !== 'insecure')
  expect(watchOffline(show)).toBeUndefined()
  expect(container.getRegistration).not.toHaveBeenCalled()
  expect(container.register).not.toHaveBeenCalled()
})

it('requires a gesture, waits for verification and detects subsequent eviction', async () => {
  const { show, container, worker, reg } = setup()
  const session = watchOffline(show)!
  await vi.waitFor(() => expect(show).toHaveBeenLastCalledWith({ phase: 'idle' }))
  expect(container.register).not.toHaveBeenCalled()
  await session.prepare()
  expect(container.register).toHaveBeenCalledWith(worker.scriptURL, { type: 'module', scope: reg.scope, updateViaCache: 'none' })
  expect(show).toHaveBeenLastCalledWith({ phase: 'ready' })
  container.getRegistration.mockResolvedValue(reg)
  worker.postMessage.mockImplementationOnce((_, ports) => ports[0].postMessage({ state: 'missing' }))
  window.dispatchEvent(new Event('focus'))
  await vi.waitFor(() => expect(show).toHaveBeenLastCalledWith({ phase: 'missing' }))
  await session.prepare()
  expect(worker.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ action: 'repair' }), expect.any(Array))
  expect(show).toHaveBeenLastCalledWith({ phase: 'ready' })
  session.stop()
})

it('never replaces an unrelated registration', async () => {
  const { container, reg, show } = setup()
  reg.active.scriptURL += '.other'
  container.getRegistration.mockResolvedValue(reg)
  const session = watchOffline(show)!
  await vi.waitFor(() => expect(show).toHaveBeenLastCalledWith({ phase: 'unsupported' }))
  expect(container.register).not.toHaveBeenCalled()
  session.stop()
})

it('reports quota and install failure without promising readiness', async () => {
  const { container, show } = setup()
  container.register.mockRejectedValueOnce(new DOMException('', 'QuotaExceededError')).mockRejectedValueOnce(Error())
  const session = watchOffline(show)!
  await vi.waitFor(() => expect(show).toHaveBeenLastCalledWith({ phase: 'idle' }))
  await session.prepare()
  expect(show).toHaveBeenLastCalledWith({ phase: 'quota' })
  await session.prepare()
  expect(show).toHaveBeenLastCalledWith({ phase: 'failed' })
  session.stop()
})

it('verifies a waiting update without claiming tabs or interrupting a game', async () => {
  const { container, reg, show, worker } = setup()
  const waiting = { ...worker, state: 'installed', postMessage: vi.fn(worker.postMessage) }
  container.getRegistration.mockResolvedValue(Object.assign(reg, { waiting }))
  const session = watchOffline(show)!
  await vi.waitFor(() => expect(show).toHaveBeenLastCalledWith({ phase: 'waiting' }))
  expect(waiting.postMessage).toHaveBeenCalledWith(expect.objectContaining({ adopt: false, action: 'check' }), expect.any(Array))
  expect(reg.update).not.toHaveBeenCalled()
  session.stop()
})
