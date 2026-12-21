import { gameBase, usesBrowserRoutes } from './appMode'

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
type Status = 'available' | 'asking' | 'installed'

export function createWebInstall() {
  let prompt: InstallPrompt | undefined
  let status: Status = 'available'
  const listeners = new Set<() => void>()
  function update(next: Status) {
    status = next
    listeners.forEach(listener => listener())
  }

  function start() {
    if (usesBrowserRoutes()) return
    const media = window.matchMedia?.('(display-mode: standalone)')
    const standalone = () => media?.matches || (navigator as Navigator & { standalone?: boolean }).standalone
    function installed() {
      prompt = undefined
      update('installed')
    }
    function displayChanged() {
      if (standalone()) installed()
    }
    if (standalone()) {
      installed()
      // A home-screen shortcut may reopen the site root without the manifest hash.
      if (!location.hash) history.replaceState(history.state, '', '#' + gameBase)
    }
    function capture(event: Event) {
      if (status !== 'available') return
      event.preventDefault()
      prompt = event as InstallPrompt
    }
    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', installed)
    media?.addEventListener?.('change', displayChanged)
    return () => {
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', installed)
      media?.removeEventListener?.('change', displayChanged)
      prompt = undefined
      status = 'available'
    }
  }

  async function request() {
    if (status !== 'available') return
    const event = prompt
    if (!event) return 'instructions'
    prompt = undefined
    update('asking')
    try {
      await event.prompt()
      return (await event.userChoice).outcome
    } catch {
      return 'instructions'
    } finally {
      // Acceptance alone does not confirm that installation finished.
      if (getStatus() === 'asking') update('available')
    }
  }

  function getStatus() { return status }
  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }
  return { start, request, getStatus, subscribe }
}

export const webInstall = createWebInstall()
