import { Capacitor } from '@capacitor/core'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createWebInstall } from './webInstall'

let install: ReturnType<typeof createWebInstall>
let stop: (() => void) | undefined

beforeEach(() => {
  vi.stubEnv('DEV', false)
  install = createWebInstall()
})
afterEach(() => {
  stop?.()
  history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function offer(outcome = 'accepted', prompt = vi.fn(async () => {})) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt, userChoice: Promise.resolve({ outcome }),
  })
  window.dispatchEvent(event)
  return event
}

it.each(['accepted', 'dismissed'])('captures the early prompt once for %s without assuming installation', async outcome => {
  stop = install.start()
  const event = offer(outcome)
  expect(event.defaultPrevented).toBe(true)
  expect(event.prompt).not.toHaveBeenCalled()
  const first = install.request()
  expect(install.getStatus()).toBe('asking')
  await install.request()
  expect(await first).toBe(outcome)
  expect(install.getStatus()).toBe('available')
  expect(await install.request()).toBe('instructions')
  expect(event.prompt).toHaveBeenCalledTimes(1)
  offer()
  expect(await install.request()).toBe('accepted')
})

it('falls back if prompting fails or the browser has no prompt API', async () => {
  stop = install.start()
  expect(await install.request()).toBe('instructions')
  offer('accepted', vi.fn(async () => { throw new Error('denied') }))
  expect(await install.request()).toBe('instructions')
  expect(install.getStatus()).toBe('available')
})

it('keeps appinstalled even if it arrives before the choice resolves', async () => {
  stop = install.start()
  offer()
  const pending = install.request()
  window.dispatchEvent(new Event('appinstalled'))
  await pending
  expect(install.getStatus()).toBe('installed')
  expect(offer().defaultPrevented).toBe(false)
  expect(location.hash).toBe('')
})

it.each(['/', '/Galerows/'])('opens the catalog on standalone startup under %s', base => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(display-mode: standalone)' }))
  history.replaceState(null, '', base)
  stop = install.start()
  expect(install.getStatus()).toBe('installed')
  expect(location.pathname + location.hash).toBe(base + '#/jogar')
})

it('preserves an existing deep link on iOS standalone startup', () => {
  vi.stubGlobal('navigator', { standalone: true })
  history.replaceState(null, '', '/Galerows/#/jogar/games/mimica')
  stop = install.start()
  expect(install.getStatus()).toBe('installed')
  expect(location.hash).toBe('#/jogar/games/mimica')
})

it('does not intercept events or rewrite startup in Capacitor', () => {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  stop = install.start()
  expect(stop).toBeUndefined()
  expect(offer().defaultPrevented).toBe(false)
  expect(location.hash).toBe('')
})
