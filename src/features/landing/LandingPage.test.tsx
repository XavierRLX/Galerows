import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { webInstall } from '../../app/webInstall'
import { LandingPage } from './LandingPage'

vi.mock('./landing.config', () => ({ storeLinks: { apple: undefined, google: undefined } }))
afterEach(() => {
  cleanup()
  history.replaceState(null, '', '/')
  vi.unstubAllEnvs()
})

describe('landing visitor experience', () => {
  it('keeps branding, catalog images and privacy within the Pages subpath', () => {
    vi.stubEnv('BASE_URL', '/Galerows/')
    const { container } = render(<LandingPage />)
    for (const image of container.querySelectorAll('img')) {
      expect(image.getAttribute('src')).toMatch(/^\/Galerows\/assets\//)
    }
    expect(screen.getByRole('link', { name: /política de privacidade/i })).toHaveAttribute('href', '/Galerows/privacy.html')
  })

  it('opens the web catalog and keeps unpublished stores disabled', () => {
    render(<LandingPage />)
    for (const store of ['App Store', 'Google Play']) {
      for (const button of screen.getAllByRole('button', { name: `${store}: download em breve` })) {
        expect(button).toBeDisabled()
      }
    }
    for (const link of screen.getAllByRole('link', { name: 'Jogar agora' })) {
      expect(link).toHaveAttribute('href', '#/jogar')
    }
    expect(screen.getByRole('link', { name: /política de privacidade/i })).toHaveAttribute('href', '/privacy.html')
  })

  it('lets visitors filter the real catalog and return to all games', async () => {
    const user = userEvent.setup()
    render(<LandingPage />)
    await user.click(screen.getByRole('button', { name: 'Dedução & mistério' }))
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(3)
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual(['Impostor da Palavra', 'Última Pista', 'Cidade Dorme'])
    expect(screen.getByRole('status')).toHaveTextContent('3 jogos para descobrir')
    await user.click(screen.getByRole('button', { name: 'Todos os jogos' }))
    expect(screen.getAllByRole('article')).toHaveLength(10)
  })

  it('closes the mobile menu when a destination is chosen', async () => {
    const user = userEvent.setup()
    render(<LandingPage />)
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByRole('link', { name: 'Os jogos' }))
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false')
  })
})

it('explains installation on each platform and keeps browser play accessible', async () => {
  const user = userEvent.setup()
  render(<LandingPage />)
  await user.click(screen.getAllByRole('button', { name: 'Instalar no celular' })[0])
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText(/Compartilhar → Adicionar à Tela de Início → Abrir como App da Web/)).toBeVisible()
  expect(dialog.getByText('Android no Chrome')).toBeVisible()
  expect(dialog.getByText('Computador')).toBeVisible()
  expect(dialog.getByText(/precisa de conexão/)).toBeVisible()
  expect(dialog.getByRole('link', { name: 'Jogar agora' })).toHaveAttribute('href', '#/jogar')
  await user.click(dialog.getByRole('button', { name: 'Fechar' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it.each([
  ['dismissed', 'Instalação cancelada. Você pode jogar no navegador.'],
  ['accepted', 'Pedido aceito. Confira a instalação no seu aparelho.'],
])('keeps play available after the prompt is %s', async (outcome, feedback) => {
  const stop = webInstall.start()
  try {
    const prompt = vi.fn()
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt, userChoice: Promise.resolve({ outcome }),
    }))
    render(<LandingPage />)
    await userEvent.click(screen.getAllByRole('button', { name: 'Instalar no celular' })[0])
    expect(prompt).toHaveBeenCalledOnce()
    expect(await screen.findByText(feedback)).toBeVisible()
    expect(screen.getAllByRole('link', { name: 'Jogar agora' })).toHaveLength(3)
  } finally { stop?.() }
})

it('hides all installation buttons after confirmed installation', () => {
  const stop = webInstall.start()
  try {
    window.dispatchEvent(new Event('appinstalled'))
    render(<LandingPage />)
    expect(screen.queryByRole('button', { name: 'Instalar no celular' })).toBeNull()
    expect(screen.getAllByRole('link', { name: 'Jogar agora' })).toHaveLength(3)
  } finally { stop?.() }
})
