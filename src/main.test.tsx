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
    expect(screen.getByRole('button', { name: 'Multiplayer local' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '1 celular' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('button', { name: 'Criar sala' })).toBeNull()
    visit('#/jogar/games/mimica')
    expect(await screen.findByRole('heading', { name: 'Mímica', level: 1 })).toBeInTheDocument()
    visit('#/jogar/__lan-diagnostic')
    await waitFor(() => expect(window.location.hash).toBe('#/jogar'))
    const { default: i18n } = await import('./i18n')
    for (const locale of ['en-US', 'es-419', 'pt-BR']) {
      await act(async () => { await i18n.changeLanguage(locale) })
      visit('#/jogar/players')
      expect(await screen.findByText(i18n.t('guide.webGroupDescription'))).toBeInTheDocument()
      await waitFor(() => expect(document.documentElement.lang).toBe(locale))
      visit('')
      await waitFor(() => expect(document.documentElement.lang).toBe('pt-BR'))
      visit('#/jogar')
      await waitFor(() => expect(document.documentElement.lang).toBe(locale))
    }
    visit('')
    expect(await screen.findByRole('link', { name: 'Os jogos' })).toBeInTheDocument()
  } finally {
    cleanup()
    window.history.replaceState(null, '', '/')
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
}, 10000)
