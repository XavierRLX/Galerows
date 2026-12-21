import { Capacitor } from '@capacitor/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { gameUrl, isPublicWeb, shouldRenderGameApp, subscribeToNavigation, usesBrowserRoutes } from './appMode'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('public website and native app entry', () => {
  it('keeps the native app accessible in production', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.stubEnv('DEV', false)
    expect(usesBrowserRoutes()).toBe(true)
    expect(shouldRenderGameApp()).toBe(true)
    expect(isPublicWeb()).toBe(false)
    expect(gameUrl('/players')).toBe(window.location.origin + '/players')
  })

  it('serves the landing at the production root, even with preview flags', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false)
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_APP_PREVIEW', '1')
    vi.stubEnv('VITE_LAN_DIAGNOSTICS', '1')
    expect(shouldRenderGameApp()).toBe(false)
  })

  it('allows explicit local browser testing of the game', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false)
    vi.stubEnv('DEV', true)
    vi.stubEnv('VITE_APP_PREVIEW', '1')
    expect(usesBrowserRoutes()).toBe(true)
    expect(shouldRenderGameApp()).toBe(true)
    expect(isPublicWeb()).toBe(false)
    expect(gameUrl('/players')).toBe(window.location.origin + '/players')
  })
})

describe('website navigation', () => {
  it.each(['/', '/Galerows/'])('keeps entry and invitation links under %s', (base) => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('BASE_URL', base)
    vi.stubEnv('VITE_LAN_CORE_PROBE', '1')
    expect(usesBrowserRoutes()).toBe(false)
    expect(isPublicWeb()).toBe(true)
    const path = '/games/adedonha/setup?code=a%2Bb%3D'
    expect(gameUrl(path)).toBe(window.location.origin + base + '#/jogar' + path)
    for (const hash of ['#/jogar', '#/jogar/', '#/jogar?from=site', '#/jogar' + path]) {
      window.history.replaceState(null, '', base + hash)
      expect(shouldRenderGameApp()).toBe(true)
    }
  })

  it.each(['#inicio', '#jogos', '#duvidas', '#/jogador', '#/jogar-extra', '#/__lan-core'])('keeps %s outside the game', (hash) => {
    window.history.replaceState(null, '', hash)
    expect(shouldRenderGameApp()).toBe(false)
  })

  it('tracks hash and history changes until unsubscribed', () => {
    const snapshots: boolean[] = []
    const unsubscribe = subscribeToNavigation(() => snapshots.push(shouldRenderGameApp()))
    window.history.replaceState(null, '', '#/jogar')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    window.history.replaceState(null, '', '#jogos')
    window.dispatchEvent(new PopStateEvent('popstate'))
    unsubscribe()
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    expect(snapshots).toEqual([true, false])
  })
})
