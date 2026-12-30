import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { initializeI18n } from '../../i18n'
import { HubScreen } from './HubScreen'
import { HubHeader } from './HubHeader'

const nativeLanAvailable = vi.hoisted(() => vi.fn(() => false))
vi.mock('../multiplayer/lan/lanPlatform', () => ({ lanNativeMvpAvailable: nativeLanAvailable }))

beforeAll(async () => { await initializeI18n() })
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  nativeLanAvailable.mockReturnValue(false)
})

const renderHeader = (full = false) => render(
  <MemoryRouter initialEntries={['/']}>
    <Routes>
      <Route path="/" element={full ? <HubScreen /> : <HubHeader />} />
      <Route path="/players" element={<p>Grupo aberto</p>} />
      <Route path="/settings" element={<p>Configurações abertas</p>} />
    </Routes>
  </MemoryRouter>,
)

describe('Hub header — game launcher', () => {
  it('keeps the official brand in a compact header with no marketing hero', () => {
    const { container } = renderHeader()
    const heading = screen.getByRole('heading', { level: 1, name: 'Galerows — Jogos da Galera' })
    expect(heading).toHaveClass('hub-visually-hidden')
    expect(container.querySelector('.hub-group-icon img')).toHaveAttribute('src', '/assets/brand/galerows-mark.svg')
    expect(container.querySelector('.hub-brand-row')).not.toBeInTheDocument()
    expect(container.querySelector('.hub-welcome')).not.toBeInTheDocument()
    expect(container.querySelector('.hub-mode-guide')).not.toBeInTheDocument()
  })

  it('shows an actionable Minha Galera banner explaining rooms and lobby', () => {
    const { container } = renderHeader()
    const shortcuts = screen.getByRole('navigation', { name: 'Atalhos do Galerows' })
    const groupButton = screen.getByRole('button', { name: 'Minha Galera' })
    expect(shortcuts.querySelectorAll('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Abrir Kit da Galera' })).toBeInTheDocument()
    expect(groupButton).toHaveClass('hub-group-card')
    expect(groupButton).toHaveAttribute('aria-describedby', 'hub-group-hint')
    expect(screen.getByText('Criar • Entrar')).toBeInTheDocument()
    expect(screen.queryByText('Jogadores • Salas em breve')).not.toBeInTheDocument()
    expect(container.querySelector('.hub-group-card')).toBe(groupButton)
  })

  it('keeps the create/join hint visible when native lobby flags are enabled', () => {
    vi.stubEnv('VITE_GAMES_FIRST_LAN_ENTRY', '1')
    vi.stubEnv('VITE_LAN_PERSISTENT_LOBBY_UI', '1')
    nativeLanAvailable.mockReturnValue(true)
    renderHeader()
    expect(screen.getByText('Criar • Entrar')).toBeInTheDocument()
    expect(screen.queryByText('Jogadores • Salas em breve')).not.toBeInTheDocument()
  })

  it.each([
    ['Minha Galera', 'Grupo aberto'],
    ['Abrir configurações', 'Configurações abertas'],
  ])('preserves the %s navigation destination', async (label, destination) => {
    renderHeader(true)
    await userEvent.setup().click(screen.getByRole('button', { name: label }))
    expect(screen.getByText(destination)).toBeInTheDocument()
  })

  it('does not add disconnected room or ranking shortcuts', () => {
    renderHeader()
    expect(screen.queryByRole('button', { name: 'Criar sala' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Entrar em sala' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ranking da Galera' })).not.toBeInTheDocument()
  })
})
