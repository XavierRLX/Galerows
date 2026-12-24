import { Capacitor } from '@capacitor/core'

export const gameBase = '/jogar'

export function isPublicWeb() {
  return !import.meta.env.DEV && !Capacitor.isNativePlatform()
}

export function usesBrowserRoutes() {
  return Capacitor.isNativePlatform() || (import.meta.env.DEV && (
    import.meta.env.VITE_APP_PREVIEW === '1'
    || import.meta.env.VITE_LAN_DIAGNOSTICS === '1'
    || import.meta.env.VITE_LAN_CORE_PROBE === '1'
  ))
}

export function shouldRenderGameApp() {
  const path = window.location.hash.slice(1).split(/[?#]/, 1)[0]
  return usesBrowserRoutes() || path === gameBase || path.startsWith(gameBase + '/')
}

export function subscribeToNavigation(update: () => void) {
  // On Back, leave the game before HashRouter handles a landing anchor.
  window.addEventListener('popstate', update, true)
  window.addEventListener('hashchange', update)
  return () => {
    window.removeEventListener('popstate', update, true)
    window.removeEventListener('hashchange', update)
  }
}

export function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

export function gameUrl(path: string) {
  const prefix = usesBrowserRoutes() ? '' : publicAsset('#' + gameBase)
  return window.location.origin + prefix + path
}

// Keep the room flow available for development and the native apps.
// Public PWA builds stay single-device unless explicitly opted in.
export const webRoomsEnabled = () => import.meta.env.DEV || import.meta.env.VITE_WEB_ROOMS === '1'
