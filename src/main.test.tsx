import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { Entry } from './app/Entry'
import { expect, it, vi } from 'vitest'

it('switches between the lazy landing and the real hash router on history changes', async () => {
  vi.stubEnv('DEV', false)
  vi.stubGlobal('scrollTo', vi.fn())
  const visit = (hash: string) => act(() => {
    window.history.replaceState(null, '', '/Galerows/' + hash)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  try {
    const { container } = render(<Entry />)
    expect(await screen.findAllByRole('link', { name: 'Jogar agora' })).toHaveLength(3)
    expect(screen.queryByRole('dialog')).toBeNull()
    visit('#/jogar')
    await waitFor(() => expect(container.querySelectorAll('.hub-quick-card')).toHaveLength(10), { timeout: 5000 })
    expect(container.querySelector('.hub-game-lan')).toBeNull()
    visit('#/jogar/players')
    expect(await screen.findByText('Jogadores salvos')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Multiplayer local' })).toBeNull()
    visit('#/jogar/games/mimica')
    expect(await screen.findByRole('heading', { name: 'Mímica', level: 1 })).toBeInTheDocument()
    visit('#/jogar/__lan-diagnostic')
    await waitFor(() => expect(window.location.hash).toBe('#/jogar'))
    visit('')
    expect(await screen.findByRole('link', { name: 'Os jogos' })).toBeInTheDocument()
  } finally {
    cleanup()
    window.history.replaceState(null, '', '/')
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
}, 10000)
