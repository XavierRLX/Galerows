import { lazy, Suspense, useSyncExternalStore } from 'react'
import { gameBase, shouldRenderGameApp, subscribeToNavigation, usesBrowserRoutes } from './appMode'
import { ScreenSkeleton } from '../components/layout/ScreenSkeleton'

function loadFailed() {
  return {
    default: () => <main className="p-6 text-white" role="alert">
      <p>Não foi possível carregar o Galerows. Confira sua conexão.</p>
      <button className="mt-4 font-bold underline" onClick={() => window.location.reload()}>Tentar novamente</button>
    </main>,
  }
}

const Game = lazy(() => Promise.all([import('./App'), import('../i18n')])
  .then(async ([app, i18n]) => {
    await i18n.initializeI18n()
    return { default: app.App }
  }).catch(loadFailed))

const Landing = lazy(() => import('../features/landing/LandingPage')
  .then(({ LandingPage }) => ({ default: LandingPage })).catch(loadFailed))

export function Entry() {
  const playing = useSyncExternalStore(subscribeToNavigation, shouldRenderGameApp)
  const path = usesBrowserRoutes() ? window.location.pathname : window.location.hash.slice(1).split(/[?#]/, 1)[0]
  const hub = path === gameBase || path === gameBase + '/' || path === '/'
  return <Suspense fallback={<ScreenSkeleton variant={!playing ? 'landing' : hub ? 'hub' : 'screen'} />}>
    {playing ? <Game /> : <Landing />}
  </Suspense>
}
