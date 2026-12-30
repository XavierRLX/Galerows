import { beforeAll, afterEach, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { initializeI18n } from '../../i18n'
import { AppRoutes } from '../../app/routes'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { usePlayersStore } from '../players/players.store'
vi.mock('./boardDb', () => ({ boardRecord: vi.fn(async () => undefined), clearBoard: vi.fn() }))
beforeAll(async () => {
  await initializeI18n()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
async function open(id: string) {
  render(
    <MemoryRouter initialEntries={['/kit/' + id]}>
      <AppRoutes />
    </MemoryRouter>,
  )
  await screen.findByText('Dados desta ferramenta', {}, { timeout: 3000 })
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const change = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
it('opens from the hub and restores focus after a native back', async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <AppRoutes />
    </MemoryRouter>,
  )
  click('Abrir Kit da Galera')
  fireEvent.click(await screen.findByRole('button', { name: 'Dados' }))
  await screen.findByText('Dados desta ferramenta')
  fireEvent(window, new Event('galerows:back', { cancelable: true }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Dados' })).toHaveFocus())
  click('Voltar')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Abrir Kit da Galera' })).toHaveFocus())
})
it('blocks a second roll and stores one total', async () => {
  await open('dados')
  change('Quantidade', '3')
  click('Rolar')
  expect(screen.getByText('Rolar')).toBeDisabled()
  expect(document.querySelectorAll('.die')).toHaveLength(3)
  expect(screen.getByText('Histórico · 1')).toBeInTheDocument()
})
it('locks a coin flip and handles a failed write without losing the result', async () => {
  await open('moeda')
  vi.spyOn(LocalPreferences, 'setJson').mockRejectedValue(new Error('quota'))
  click('Lançar')
  expect(screen.getByText('Lançar')).toBeDisabled()
  expect(await screen.findByRole('alert')).toBeVisible()
  expect(screen.getByText(/^(Cara|Coroa)$/)).toBeVisible()
})
it('validates a range, exhausts one number and resets it', async () => {
  await open('letras-numeros')
  click('Números')
  change('Mínimo', '5')
  change('Máximo', '4')
  expect(screen.getByText('Sortear')).toBeDisabled()
  change('Máximo', '5')
  fireEvent.click(screen.getByLabelText('Evitar repetições'))
  click('Sortear')
  expect(screen.getByText('5')).toBeVisible()
  expect(screen.getByText('Sortear')).toBeDisabled()
  click('Reiniciar sorteio')
  expect(screen.getByText('Sortear')).toBeEnabled()
})
it('saves and spins a wheel without changing saved options', async () => {
  await open('roleta')
  change('Um item por linha', 'A\n\nB')
  click('Adicionar')
  change('Nome da roleta', 'Teste')
  click('Salvar')
  fireEvent.click(screen.getByLabelText('Retirar sorteados do ciclo'))
  click('Girar')
  expect(screen.getByText(/Última opção/)).toBeVisible()
  expect(screen.getByText('Girar')).toBeDisabled()
  await waitFor(() => expect(screen.getByText('Reiniciar sorteio')).toBeEnabled(), { timeout: 3000 })
  click('Reiniciar sorteio')
  expect(screen.getByLabelText('Nome 2')).toHaveValue('B')
})
it('copies the group and splits seven into three balanced teams', async () => {
  const players = Array.from({ length: 7 }, (_, i) => ({ id: String(i), name: 'P' + i }))
  usePlayersStore.setState({
    hydrated: true,
    group: { players, schemaVersion: 1, id: 'g', name: 'Test', updatedAt: '' },
  })
  await open('times')
  click('Importar de Minha Galera')
  click('Selecionar todos')
  click('Adicionar (7)')
  change('Nome 1', 'Alterado')
  click('Máximo por time')
  change('Máximo por time', '3')
  click('Sortear')
  expect(screen.getAllByRole('combobox')).toHaveLength(7)
  expect(screen.getByLabelText('Time 3')).toBeVisible()
  expect(players[0].name).toBe('P0')
})
it('hides answer and player from assistive technology on backgrounding', async () => {
  await open('notas')
  click('Nova nota')
  change('Resposta', 'Segredo')
  change('Jogador (opcional)', 'Bia')
  fireEvent(document, new Event('visibilitychange'))
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(document.body.textContent).not.toContain('Segredo')
  click('Revelar')
  expect(screen.getByLabelText('Resposta')).toHaveValue('Segredo')
  click('Nova lista')
  expect(screen.queryByDisplayValue('Segredo')).toBeNull()
  cleanup()
  await open('notas')
  expect(screen.queryByRole('textbox')).toBeNull()
  fireEvent.click(screen.getAllByText('Revelar')[1])
  expect(screen.getByLabelText('Resposta')).toHaveValue('Segredo')
})
it('supports winning, undoing, and manual draws', async () => {
  await open('placar')
  change('Um item por linha', 'A\nB')
  click('Adicionar')
  change('Meta opcional', '1')
  click('Iniciar')
  click('+1 A')
  expect(screen.getByText('Vitória · A')).toBeVisible()
  click('Desfazer')
  click('Encerrar')
  expect(screen.getByText('Empate · A, B')).toBeVisible()
})
it('resumes a timer after navigation and exits full screen first', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(100)
  await open('tempo')
  click('Iniciar')
  now.mockReturnValue(20100)
  fireEvent(document, new Event('visibilitychange'))
  await waitFor(() => expect(screen.getByRole('timer')).toHaveTextContent('00:00:40'))
  click('Tela cheia')
  click('Voltar')
  expect(screen.getByText('Pausar')).toBeVisible()
  now.mockReturnValue(60100)
  fireEvent(document, new Event('visibilitychange'))
  expect(await screen.findByText('Tempo esgotado!')).toBeVisible()
})
it('draws, undoes and redoes a stroke', async () => {
  const ctx = {
    beginPath: vi.fn(),
    arc: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  )
  await open('lousa')
  const canvas = screen.getByLabelText('Lousa')
  canvas.setPointerCapture = vi.fn()
  fireEvent.pointerDown(canvas, { button: 0, pointerId: 1, clientX: 20, clientY: 20 })
  fireEvent.pointerUp(canvas, { pointerId: 1 })
  expect(screen.getByText('Desfazer')).toBeEnabled()
  click('Desfazer')
  click('Refazer')
  expect(ctx.stroke).toHaveBeenCalled()
})
