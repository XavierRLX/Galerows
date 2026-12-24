import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Capacitor } from '@capacitor/core'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { initializeI18n } from '../../i18n'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'

beforeAll(async () => { await initializeI18n() })
afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  await LocalPreferences.remove(STORAGE_KEYS.gameFavorites)
  await LocalPreferences.remove(STORAGE_KEYS.gameUsage)
})

describe('G5D — acesso à LAN dentro de Minha Galera', () => {
  it('keeps initial catalog clean and routes through the people icon to enter/create LAN rooms', async () => {
    vi.stubEnv('VITE_GAMES_FIRST_LAN_ENTRY', '1')
    vi.stubEnv('VITE_LAN_PERSISTENT_LOBBY_UI', '1')
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android')
    const { HubScreen } = await import('../hub/HubScreen')
    const { PlayersScreen } = await import('./PlayersScreen')
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<HubScreen />} />
        <Route path="/players" element={<PlayersScreen />} />
        <Route path="/__lan-lobby-v2/entrar" element={<p>Rota de entrar na sala</p>} />
        <Route path="/__lan-lobby-v2/criar" element={<p>Rota de criar sala</p>} />
      </Routes>
    </MemoryRouter>)

    expect(screen.getByRole('button', { name: 'Minha Galera' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Jogar com a galera' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar sala' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Minha Galera' }))
    expect(await screen.findByRole('heading', { name: 'Como vocês vão jogar?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1 celular' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Nome da galera')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar sala' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Multiplayer local' }))
    expect(screen.queryByLabelText('Nome da galera')).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Criar sala' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar em sala' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Criar sala' }))
    expect(screen.getByText('Rota de criar sala')).toBeInTheDocument()
  })

  it('opens the join flow from Minha Galera without requiring a saved group', async () => {
    vi.stubEnv('VITE_GAMES_FIRST_LAN_ENTRY', '1')
    vi.stubEnv('VITE_LAN_PERSISTENT_LOBBY_UI', '1')
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android')
    const { PlayersScreen } = await import('./PlayersScreen')
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/players']}>
      <Routes>
        <Route path="/players" element={<PlayersScreen />} />
        <Route path="/__lan-lobby-v2/entrar" element={<p>Rota de entrar na sala</p>} />
      </Routes>
    </MemoryRouter>)
    await user.click(await screen.findByRole('button', { name: 'Multiplayer local' }))
    expect(screen.getByText(/cada pessoa joga no próprio celular/i)).toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Entrar em sala' }))
    expect(screen.getByText('Rota de entrar na sala')).toBeInTheDocument()
  })
})

function WebDestination() {
  const { state } = useLocation()
  return <p>{state?.fromMinhaGalera === true ? 'Destino multiplayer web' : 'Origem incorreta'}</p>
}

describe('Web público — acesso multiplayer em Minha Galera', () => {
  it.each([
    ['Criar sala', '/__lan-lobby-v2/criar'],
    ['Entrar em sala', '/__lan-lobby-v2/entrar'],
  ])('opens %s from the catalog without native flags', async (label, path) => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_WEB_ROOMS', '1')
    vi.stubEnv('VITE_GAMES_FIRST_LAN_ENTRY', '0')
    vi.stubEnv('VITE_LAN_PERSISTENT_LOBBY_UI', '0')
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false)
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('web')
    const { HubScreen } = await import('../hub/HubScreen')
    const { PlayersScreen } = await import('./PlayersScreen')
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<HubScreen />} />
        <Route path="/players" element={<PlayersScreen />} />
        <Route path={path} element={<WebDestination />} />
      </Routes>
    </MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Minha Galera' }))
    expect(await screen.findByRole('heading', { name: 'Como vocês vão jogar?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1 celular' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Nome da galera')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Multiplayer local' }))
    expect(screen.queryByLabelText('Nome da galera')).not.toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Criar sala' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Entrar em sala' })).toBeEnabled()
    expect(screen.queryByText(/Usar hotspot deste celular|Disponível no Android/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: label }))
    expect(screen.getByText('Destino multiplayer web')).toBeInTheDocument()
  })

  it('does not enable the browser room shortcut in the native iOS app', async () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_GAMES_FIRST_LAN_ENTRY', '1')
    vi.stubEnv('VITE_LAN_PERSISTENT_LOBBY_UI', '1')
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('ios')
    const { PlayersScreen } = await import('./PlayersScreen')
    const user = userEvent.setup()
    render(<MemoryRouter><PlayersScreen /></MemoryRouter>)
    await user.click(await screen.findByRole('button', { name: 'Multiplayer local' }))
    expect(screen.getByText(/Disponível no Android/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Criar sala' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Entrar em sala' })).not.toBeInTheDocument()
  })
})
