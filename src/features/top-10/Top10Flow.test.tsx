import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../app/routes'
import { initializeI18n } from '../../i18n'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'
import { usePlayersStore } from '../players/players.store'
import { useTop10Store } from './top10.store'

beforeAll(async () => {
  await initializeI18n()
})

describe('Top 10 complete flow', () => {
  beforeEach(async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999999)
    await LocalPreferences.remove(STORAGE_KEYS.playerGroup)
    await LocalPreferences.remove(STORAGE_KEYS.top10Session)
    usePlayersStore.setState({ group: null, hydrated: false, error: null })
    useTop10Store.setState({ deck: null, session: null, initialized: false, loading: false, resumeError: null })
  })

  it('starts, scores an answer, advances summary, and shows the result', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/games/top-10']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    await user.click(await screen.findByRole('button', { name: /^jogar$/i }))
    const guestInput = await screen.findByRole('textbox', { name: /nome do convidado/i })
    for (const name of ['Ana', 'Bia']) {
      await user.type(guestInput, name)
      await user.click(screen.getByRole('button', { name: /adicionar/i }))
    }
    expect(screen.getByLabelText(/primeiro mediador/i)).toHaveDisplayValue('Ana')
    await user.click(screen.getByRole('button', { name: /iniciar jogo/i }))
    expect(await screen.findByText(/Mediador: Ana/i)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /resposta oculta/i })[0]).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /ver gabarito/i }))
    expect(await screen.findByRole('dialog')).toHaveTextContent(/Só para Ana/i)
    const { deck, session } = useTop10Store.getState()
    const label = deck!.cards.find((c) => c.id === session!.currentCardId)!.answers[0]!.label
    expect(screen.getByRole('dialog')).toHaveTextContent(label)
    fireEvent(window, new Event('blur'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /resposta oculta/i })).toHaveLength(10)
    expect(screen.queryByText(label)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /ver gabarito/i }))
    await user.click(screen.getAllByRole('button', { name: /10 pontos/i })[0])
    expect(screen.queryByRole('button', { name: /Ana \+10/i })).not.toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: /Bia/i }))
    expect(await screen.findByText(/Bia ganhou 10 pontos/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /encerrar carta/i }))
    await user.click(await screen.findByRole('button', { name: /próxima carta/i }))
    expect(await screen.findByText(/Mediador: Bia/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /encerrar carta/i }))
    await user.click(await screen.findByRole('button', { name: /ver resultado/i }))

    expect(await screen.findByRole('heading', { name: /Bia venceu/i })).toBeInTheDocument()
    expect(screen.getByText('10 pontos')).toBeInTheDocument()
  })

  it('retains saved player IDs in teams, rotates mediators and reuses the roster', async () => {
    await usePlayersStore.getState().load()
    for (const name of ['Ana', 'Bia']) await usePlayersStore.getState().add(name)
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/games/top-10/setup']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    await user.click(await screen.findByRole('button', { name: 'Equipes' }))
    for (const name of ['Ana', 'Bia']) await user.click(screen.getByRole('button', { name }))
    const first = screen.getByLabelText('Primeiro mediador')
    await user.selectOptions(first, 'Rubi')
    await user.click(screen.getByRole('button', { name: /Iniciar jogo/ }))
    expect(await screen.findByText('Mediador: Rubi')).toBeInTheDocument()
    expect(useTop10Store.getState().session!.teams.flatMap((t) => t.memberIds)).toEqual(
      usePlayersStore.getState().group!.players.map((p) => p.id),
    )
    await user.click(screen.getByRole('button', { name: 'Ver gabarito' }))
    await user.click(screen.getByRole('button', { name: /1 ponto$/ }))
    await user.click(screen.getByRole('button', { name: 'Revelar sem ponto' }))
    expect(await screen.findByText('#10 revelada sem ponto')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Encerrar carta' }))
    await user.click(await screen.findByRole('button', { name: 'Próxima carta' }))
    expect(await screen.findByText('Mediador: Azul')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Encerrar carta' }))
    await user.click(await screen.findByRole('button', { name: 'Ver resultado' }))
    await user.click(await screen.findByRole('button', { name: 'Jogar novamente' }))
    expect(await screen.findByLabelText('Primeiro mediador')).toHaveDisplayValue('Rubi')
    expect(screen.getByRole('button', { name: /Iniciar jogo/ })).toBeEnabled()
  })
})
