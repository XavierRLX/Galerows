import { paginate } from './paginate'

import { nextPending, createUltimaPistaProgress } from './ultimaPista.types'
import { resolvePackagedUltimaPistaDeck } from './content/ultimaPistaContent.service'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../../app/routes'
import i18n, { initializeI18n } from '../../i18n'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { contentOverrideKey, STORAGE_KEYS } from '../../lib/storage/storage.keys'
import deck from './content/decks/pt-BR.json'
import { useUltimaPistaStore } from './ultimaPista.store'

const [first, second] = deck.cards

beforeAll(async () => {
  await initializeI18n()
})

describe('Última Pista complete flow', () => {
  afterEach(async () => {
    await LocalPreferences.remove(contentOverrideKey('ultima-pista', 'pt-BR'))
    vi.restoreAllMocks()
  })

  beforeEach(async () => {
    cleanup()
    await i18n.changeLanguage('pt-BR')
    await LocalPreferences.remove(STORAGE_KEYS.ultimaPistaProgress)
    useUltimaPistaStore.setState({
      skipOnce: undefined,
      deck: null,
      progress: null,
      initialized: false,
      loading: false,
    })
  })

  const show = (path = '') =>
    render(
      <MemoryRouter initialEntries={['/games/ultima-pista' + path]}>
        <AppRoutes />
      </MemoryRouter>,
    )
  const button = (name: string | RegExp) => screen.getByRole('button', { name })
  const tap = async (name: string | RegExp) => {
    const el = await screen.findByRole('button', { name })
    await waitFor(() => expect(el).toBeEnabled())
    fireEvent.click(el)
  }
  const unlock = /Estou com o celular/
  const progress = () =>
    LocalPreferences.getJson<{ solvedCardIds: number[]; cardOrder: number[] }>(
      STORAGE_KEYS.ultimaPistaProgress,
    )
  const ids = deck.cards.map((c) => c.id)
  const seed = async (solvedCardIds: number[]) =>
    LocalPreferences.setJson(STORAGE_KEYS.ultimaPistaProgress, {
      ...createUltimaPistaProgress(resolvePackagedUltimaPistaDeck('pt-BR').deck),
      solvedCardIds,
    })
  function hidden() {
    expect(document.body.textContent).not.toContain(first.story)
    for (const fact of first.essentialFacts) expect(document.body.textContent).not.toContain(fact)
  }
  async function play() {
    await tap(unlock)
    expect(screen.getByText(first.story)).toBeInTheDocument()
    await tap('Mostrar enigma')
    hidden()
    await tap('Encerrar caso')
  }
  it('guards a double tap, relocks on background and preserves private notes only for this round', async () => {
    show()
    await tap('Puxar caso')
    const gate = await screen.findByRole('button', { name: unlock })
    expect(gate).toBeDisabled()
    fireEvent.click(gate, { detail: 2 })
    await waitFor(() => expect(gate).toBeEnabled())
    fireEvent.click(gate, { detail: 2 })
    hidden()
    await tap(unlock)
    fireEvent(window, new Event('blur'))
    hidden()
    await tap(unlock)
    fireEvent(window, new Event('pagehide'))
    hidden()
    await tap(unlock)
    await tap(/O que precisa/)
    fireEvent.click(screen.getByRole('checkbox'))
    await tap('Mostrar enigma')
    hidden()
    await tap('Ampliar')
    hidden()
    fireEvent(window, new Event('galerows:back', { cancelable: true }))
    await tap('Consultar solução')
    hidden()
    await tap('Cancelar')
    hidden()
    await tap('Consultar solução')
    await tap(unlock)
    expect(screen.getByRole('checkbox')).toBeChecked()
    await tap('Mostrar enigma')
    await tap('Encerrar caso')
    await tap('Continuar investigando')
    await tap('Encerrar caso')
    await tap('Acertamos')
    hidden()
    await tap('Cancelar')
    await tap('Sair do caso')
    hidden()
    expect((await progress())?.solvedCardIds).toEqual([])
  })
  it('pins the solved card through reveal and never toggles during review', async () => {
    show()
    await tap('Puxar caso')
    await play()
    await tap('Acertamos')
    hidden()
    await tap('Revelar para todos')
    expect(await screen.findByText('Resolvido')).toBeVisible()
    expect(screen.getByText(first.story)).toBeVisible()
    await tap('Sair do caso')
    await tap('Arquivo')
    await tap(new RegExp('^1 · ID ' + first.id + ' '))
    hidden()
    await play()
    await tap('Acertamos')
    await tap('Revelar para todos')
    await screen.findByText('Resolvido')
    expect((await progress())?.solvedCardIds).toEqual([first.id])
    await tap('Próximo caso')
    hidden()
    expect(screen.getByText(new RegExp(second.title))).toBeVisible()
  })
  it('reveals without credit, skips the same case and clears checklist', async () => {
    show('/play')
    await tap('Abrir caso')
    await tap(unlock)
    await tap(/O que precisa/)
    fireEvent.click(screen.getByRole('checkbox'))
    await tap('Mostrar enigma')
    await tap('Encerrar caso')
    await tap('Revelar sem resolver')
    hidden()
    await tap('Revelar para todos')
    expect(await screen.findByText('Revelado')).toBeVisible()
    expect(screen.getByText(first.story)).toBeVisible()
    expect((await progress())?.solvedCardIds).toEqual([])
    await tap('Próximo caso')
    await tap(unlock)
    expect(screen.getByText(second.story)).toBeVisible()
    await tap(/O que precisa/)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })
  it('uses IDs for deep links, positions for swipes and arrows', async () => {
    const index = ids.findIndex((id, i) => id !== i + 1)
    const target = deck.cards[index < 0 ? 1 : index]
    show('/play?card=' + target.id)
    await screen.findByText(target.title)
    const article = screen.getByRole('article')
    fireEvent.pointerDown(article, { clientX: 240 })
    fireEvent.pointerUp(article, { clientX: 80 })
    expect(screen.getByText(deck.cards[(ids.indexOf(target.id) + 1) % ids.length].title)).toBeVisible()
    await tap('Anterior')
    await tap('Abrir caso')
    await tap('Cancelar')
    expect(screen.getByText(target.title)).toBeVisible()
    expect(document.body.textContent).not.toContain(target.story)
  })
  it('persists a single shuffle across entry and skips solved cards', async () => {
    await seed([first.id])
    show()
    await tap('Embaralhado')
    await waitFor(() => expect(button('Embaralhado')).toHaveAttribute('aria-pressed', 'true'))
    const order = (await progress())!.cardOrder
    expect(order).not.toEqual(ids)
    await tap('Continuar')
    await tap(unlock)
    expect(
      screen.getByText(deck.cards.find((c) => c.id === order.find((id) => id !== first.id))!.story),
    ).toBeVisible()
    await tap('Voltar')
    await tap('Cancelar')
    await tap('Embaralhado')
    expect((await progress())?.cardOrder).toEqual(order)
    await tap('Sequência')
    await waitFor(async () => expect((await progress())?.cardOrder).toEqual(ids))
  })
  it('requires explicit unmark and confirmed reset from paged archive', async () => {
    await seed([first.id, second.id])
    show()
    await tap('Arquivo')
    await tap('Próxima')
    await tap('Anterior')
    await tap('Desmarcar · ' + first.title)
    await tap('Desmarcar')
    await waitFor(async () => expect((await progress())?.solvedCardIds).toEqual([second.id]))
    await tap('Redefinir progresso')
    await tap('Cancelar')
    expect((await progress())?.solvedCardIds).toEqual([second.id])
    await tap('Redefinir progresso')
    await tap('Redefinir progresso')
    await waitFor(async () => expect((await progress())?.solvedCardIds).toEqual([]))
  })
  it.each([true, false])('stops at the last pending case (win %s)', async (win) => {
    await seed(ids.slice(1))
    show()
    await tap('Continuar')
    await play()
    await tap(win ? 'Acertamos' : 'Revelar sem resolver')
    await tap('Revelar para todos')
    expect(
      await screen.findByText(win ? 'Todos os casos resolvidos' : 'Este caso continua no arquivo.'),
    ).toBeVisible()
    expect(screen.queryByText('Próximo caso')).toBeNull()
    expect((await progress())?.solvedCardIds.length).toBe(ids.length - Number(!win))
  })
  it('skips a revealed case when returning via home', async () => {
    show()
    await tap('Puxar caso')
    await play()
    await tap('Revelar sem resolver')
    await tap('Revelar para todos')
    await screen.findByText('Revelado')
    await tap('Sair do caso')
    await tap('Puxar caso')
    await tap(unlock)
    expect(screen.getByText(second.story)).toBeVisible()
  })
  it.each([1, 3, 15, 50])('navigates a %i-case deck with nonconsecutive IDs', async (size) => {
    const cards = Array.from({ length: size }, (_, i) => ({
      ...deck.cards[i % deck.cards.length],
      id: 91 + 7 * i,
      title: 'Caso ' + i,
    }))
    await LocalPreferences.setJson(contentOverrideKey('ultima-pista', 'pt-BR'), { ...deck, cards })
    show('/play?card=' + cards[size - 1].id)
    await screen.findByText('Caso ' + (size - 1))
    expect(screen.getByText('Posição ' + size + ' / ' + size)).toBeVisible()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('Caso 0')).toBeVisible()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('Caso ' + (size - 1))).toBeVisible()
    await tap('Abrir caso')
    hidden()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(button('Abrir caso')).toBeVisible()
  })
  it('shows a completed deck without starting another game or resetting', async () => {
    await seed(ids)
    show()
    await screen.findByText('Todos os casos resolvidos')
    expect(screen.queryByRole('button', { name: /Puxar caso|Continuar/ })).toBeNull()
    await tap('Arquivo')
    await tap(new RegExp('^1 · ID ' + first.id + ' '))
    hidden()
    await tap('Cancelar')
    expect((await progress())?.solvedCardIds).toEqual([...ids].sort((a, b) => a - b))
  })
  it('keeps sparse order and preserves every character across pages', () => {
    const p = createUltimaPistaProgress(resolvePackagedUltimaPistaDeck('pt-BR').deck)
    expect(nextPending({ ...p, cardOrder: [101, 55, 77], solvedCardIds: [55] }, 101)).toBe(77)
    const pages = paginate(first.story, 'pt-BR', (s) => s.length <= 60)
    expect(pages.join('')).toEqual(first.story)
    expect(pages.every((p) => p.length <= 60)).toBe(true)
  })
})
