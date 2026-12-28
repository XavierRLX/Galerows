import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { initializeI18n } from '../../i18n'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'
import { gamesRegistry } from '../games/games.registry'
import type { GameFavoritesSnapshot } from '../games/gameFavorites.types'
import type { GameUsageSnapshot } from '../games/gameUsage.types'
import { HubScreen } from './HubScreen'

beforeAll(async () => { await initializeI18n() })
beforeEach(async () => { await LocalPreferences.remove(STORAGE_KEYS.gameUsage); await LocalPreferences.remove(STORAGE_KEYS.gameFavorites) })
afterEach(async () => {
  cleanup()
  await LocalPreferences.remove(STORAGE_KEYS.gameUsage)
  await LocalPreferences.remove(STORAGE_KEYS.gameFavorites)
})

describe('HubScreen usage badges', () => {
  it('shows the complete catalog to a newcomer without LAN setup', () => {
    render(<MemoryRouter initialEntries={['/']}><HubScreen /></MemoryRouter>)
    expect(screen.getAllByRole('button', { name: /^Jogar agora / })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /^Em breve / })).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Mostrar todos os jogos' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByRole('button', { name: /^Ir para / })).toHaveLength(10)
    expect(screen.queryByRole('button', { name: /Voltar à sala/ })).not.toBeInTheDocument()
  })

  it('expands all ten quick-access previews on demand', async () => {
    render(<MemoryRouter><HubScreen /></MemoryRouter>)
    expect(screen.getByRole('region', { name: 'Carrossel de jogos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cidade Dorme' })).toBeInTheDocument()
    expect(screen.queryAllByRole('button', { name: /^Selecionar / })).toHaveLength(0)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Mostrar todos os jogos' }))
    expect(screen.getAllByRole('button', { name: /^Selecionar / })).toHaveLength(10)
    expect(screen.getByRole('button', { name: 'Recolher jogos' })).toHaveAttribute('aria-expanded', 'true')
    for (const name of ['Cidade Dorme', 'Impostor da Palavra', 'Pista Única', 'Nem Ferrando']) {
      expect(screen.getByRole('button', { name: `Selecionar ${name}` })).toBeInTheDocument()
    }
  })

  it('filters by the actual device mode and restores the available catalog', async () => {
    render(<MemoryRouter><HubScreen /></MemoryRouter>)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Por pessoa' }))
    expect(screen.getByRole('status')).toHaveTextContent('1 jogo')
    expect(screen.getByRole('button', { name: 'Jogar agora Adedonha' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Jogar agora Cidade Dorme' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '1 celular' }))
    expect(screen.getByRole('status')).toHaveTextContent('9 jogos')
    expect(screen.queryByRole('button', { name: 'Jogar agora Adedonha' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Multiplayer local' }))
    expect(screen.getByRole('status')).toHaveTextContent('3 jogos')
    expect(screen.getAllByRole('button', { name: /^Ir para / })).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'Ir para Impostor da Palavra' }))
    expect(screen.getByRole('button', { name: 'Jogar agora Impostor da Palavra' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Jogar agora / })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Todos' }))
    expect(screen.getAllByRole('button', { name: /^Jogar agora / })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /^Ir para / })).toHaveLength(10)
  })

  it('keeps the featured badge and shows a discovery badge for an unplayed game', async () => {
    render(<MemoryRouter><HubScreen /></MemoryRouter>)

    expect(screen.getByText('Destaque')).toBeInTheDocument()
    expect(await screen.findByText('Recomendado')).toBeInTheDocument()
  })

  it('shows the recent badge when there is local usage history', async () => {
    await LocalPreferences.setJson<GameUsageSnapshot>(STORAGE_KEYS.gameUsage, {
      schemaVersion: 1,
      games: {
        'nem-ferrando': { openedCount: 20, lastOpenedAt: '2026-06-20T10:00:00.000Z' },
        taboo: { openedCount: 1, lastOpenedAt: '2026-06-20T11:00:00.000Z' },
      },
    })

    render(<MemoryRouter><HubScreen /></MemoryRouter>)

    expect(await screen.findByText('Recente')).toBeInTheDocument()
  })

  it('shows the favorite icon for a locally favorited game', async () => {
    await LocalPreferences.setJson<GameFavoritesSnapshot>(STORAGE_KEYS.gameFavorites, {
      schemaVersion: 1,
      favorites: [{ gameId: 'taboo', favoritedAt: '2026-06-20T10:00:00.000Z' }],
    })

    render(<MemoryRouter><HubScreen /></MemoryRouter>)

    expect((await screen.findAllByLabelText('Jogo favorito')).length).toBeGreaterThan(0)
  })

  it('does not show a discovery badge when every available game has been opened', async () => {
    await LocalPreferences.setJson<GameUsageSnapshot>(STORAGE_KEYS.gameUsage, {
      schemaVersion: 1,
      games: Object.fromEntries(gamesRegistry.filter((game) => game.status === 'available').map((game) => [
        game.id,
        { openedCount: 1, lastOpenedAt: '2026-06-20T10:00:00.000Z' },
      ])),
    })

    render(<MemoryRouter><HubScreen /></MemoryRouter>)

    await waitFor(() => expect(screen.queryByText('Recomendado')).not.toBeInTheDocument())
  })
})
