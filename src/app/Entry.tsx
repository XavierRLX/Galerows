import { lazy, Suspense, useSyncExternalStore } from 'react'
import { shouldRenderGameApp, subscribeToNavigation } from './appMode'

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
  return <Suspense fallback={<div className="p-6 text-white" role="status">Carregando Galerows…</div>}>
    {playing ? <Game /> : <Landing />}
  </Suspense>
}
