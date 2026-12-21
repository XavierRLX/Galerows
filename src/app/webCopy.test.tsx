import { Capacitor } from '@capacitor/core'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { initializeI18n } from '../i18n'
import { gamesRegistry } from '../features/games/games.registry'
import { GuideCards } from '../features/onboarding/GuideCards'
import { AppRoutes } from './routes'

beforeAll(async () => { await initializeI18n() })
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const available = gamesRegistry.filter(game => game.status === 'available')
it.each(available)('keeps $id free of offline promises on the public web', async game => {
  vi.stubEnv('DEV', false)
  const { container } = render(<MemoryRouter initialEntries={[game.route]}><AppRoutes /></MemoryRouter>)
  expect(await screen.findByRole('heading', { level: 1 }, { timeout: 4000 })).toBeInTheDocument()
  expect(container).not.toHaveTextContent(/offline|sem conexão|sem internet/i)
})

it('keeps the native offline label', async () => {
  vi.stubEnv('DEV', false)
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
  render(<MemoryRouter initialEntries={['/games/mimica']}><AppRoutes /></MemoryRouter>)
  expect(await screen.findByText(/jogadores · offline/i)).toBeVisible()
})

it('describes browser storage and connectivity in the web guide', () => {
  vi.stubEnv('DEV', false)
  const { container } = render(<GuideCards />)
  expect(container).toHaveTextContent('neste navegador')
  expect(container).toHaveTextContent('Mantenham a conexão')
  expect(container).not.toHaveTextContent(/LAN|multiplayer/i)
})
