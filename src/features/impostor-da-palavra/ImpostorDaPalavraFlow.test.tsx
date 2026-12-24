import { Capacitor } from '@capacitor/core'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../app/routes'
import { initializeI18n } from '../../i18n'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'
import { usePlayersStore } from '../players/players.store'
import { useImpostorDaPalavraStore } from './impostorDaPalavra.store'

beforeAll(async () => { await initializeI18n() })

describe('Impostor da Palavra complete flow', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  beforeEach(async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await LocalPreferences.remove(STORAGE_KEYS.playerGroup)
    await LocalPreferences.remove(STORAGE_KEYS.impostorDaPalavraSession)
    await LocalPreferences.remove(STORAGE_KEYS.impostorDaPalavraOpeningHistory)
    usePlayersStore.setState({ group: null, hydrated: false, error: null })
    useImpostorDaPalavraStore.setState({ deck: null, session: null, initialized: false, loading: false, resumeError: null })
  })

  it.each(['web', 'native'])('plays a full local game with the %s draw policy', async platform => {
    vi.stubEnv('DEV', false)
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(platform === 'native')
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/games/impostor-da-palavra']}><AppRoutes /></MemoryRouter>)
    if (platform === 'native') await user.click(await screen.findByRole('button', { name: /^1 celular/i }))
    else expect(screen.queryByRole('button', { name: /multiplayer local/i })).toBeNull()
    await user.click(await screen.findByRole('button', { name: /configurar partida/i }))
    const guestInput = await screen.findByRole('textbox', { name: /nome do convidado/i })
    for (const name of ['Ana', 'Bia', 'Caio']) {
      await user.type(guestInput, name)
      await user.click(screen.getByRole('button', { name: /adicionar/i }))
    }
    await user.click(screen.getByRole('button', { name: /iniciar partida/i }))

    for (let round = 0; round < 3; round += 1) {
      await passSecretInfo(user, 3)
      await user.click(await screen.findByRole('button', { name: /começar as pistas/i }))
      await user.click(await screen.findByRole('button', { name: /próximo jogador/i }))
      await user.click(screen.getByRole('button', { name: /próximo jogador/i }))
      await user.click(screen.getByRole('button', { name: /começar discussão/i }))
      await user.click(await screen.findByRole('button', { name: /escolher acusado/i }))
      const session = useImpostorDaPalavraStore.getState().session!
      const accused = session.participants.find((participant) => participant.id !== session.currentImpostorId)!
      await user.click(screen.getByRole('button', { name: accused.name }))
      await user.click(screen.getByRole('button', { name: new RegExp(`confirmar acusação: ${accused.name}`, 'i') }))
      expect(await screen.findByRole('heading', { name: /resumo da rodada/i })).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: round === 2 ? /ver resultado/i : /próxima rodada/i }))
    }

    if (platform === 'web') {
      expect(await screen.findByRole('heading', { name: /temos um empate/i })).toBeInTheDocument()
      expect(screen.getAllByText(/2 pontos/i)).toHaveLength(3)
      return
    }
    expect(await screen.findByRole('heading', { name: /bia venceu/i })).toBeInTheDocument()
    expect(screen.getByText(/6 pontos/i)).toBeInTheDocument()
    expect(screen.getAllByText(/0 pontos/i)).toHaveLength(2)
  })
})

async function passSecretInfo(user: ReturnType<typeof userEvent.setup>, count: number) {
  for (let index = 0; index < count; index += 1) {
    const reveal = await screen.findByRole('button', { name: /mostrar minha informação/i })
    expect(screen.queryByText(/você é o impostor|sua palavra/i)).toBeNull()
    await user.click(reveal)
    await user.click(screen.getByRole('button', { name: /esconder e passar/i }))
  }
}
