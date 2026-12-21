import { Capacitor } from '@capacitor/core'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.resetModules()
})

it.each(['/', '/Galerows/'])('keeps web policy on the current base %s despite a store override', async base => {
  vi.stubEnv('DEV', false)
  vi.stubEnv('BASE_URL', base)
  vi.stubEnv('VITE_PRIVACY_POLICY_URL', 'https://example.org/native')
  const { privacyPolicyUrl } = await import('./privacy.config')
  expect(privacyPolicyUrl).toBe(base + 'privacy.html')
})

it.each(['', 'https://example.org/native'])('preserves native policy configuration %s', async override => {
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_PRIVACY_POLICY_URL', override)
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
  const { privacyPolicyUrl } = await import('./privacy.config')
  expect(privacyPolicyUrl).toBe(override || 'https://xavierrlx.github.io/Galerows/privacy.html')
})
