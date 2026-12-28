import { watchWebReset } from '../lib/capacitor/webPreferences'
import { gameBase, isPublicWeb, usesBrowserRoutes } from './appMode'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { lanNativeMvpAvailable } from '../features/multiplayer/lan/lanPlatform'
import { FakeAdProvider } from '../features/ads/FakeAdProvider'
import { canDisplayAds } from '../features/ads/ads.visibility'
import { initializeReviewPromptState } from '../features/play-store/reviewPrompt.service'
import { usePremiumStore } from '../features/premium/premium.store'
import { PrivacyNotice } from '../features/privacy/PrivacyNotice'
import { FirstRunGuide } from '../features/onboarding/FirstRunGuide'
import { AppRoutes } from './routes'
import { ScreenSkeleton } from '../components/layout/ScreenSkeleton'
import { ScrollToTop } from './ScrollToTop'
import { AsyncErrorNotice, GlobalErrorBoundary } from './AppErrorBoundary'
import { ActiveGameAwakeManager } from './ActiveGameAwakeManager'
import { useNativeAppSetup } from './useNativeAppSetup'

// Release builds do not import, mount, or bundle the experimental LAN owner.
const ExperimentalRoomSessionProvider = import.meta.env.VITE_GAMES_FIRST_LAN_ENTRY === '1'
  && import.meta.env.VITE_LAN_PERSISTENT_LOBBY_UI === '1'
  && lanNativeMvpAvailable()
  ? lazy(() => import('../features/multiplayer/lan/lobby/RoomSessionProvider').then(module => ({ default: module.RoomSessionProvider })))
  : null

export function App() {
  useNativeAppSetup()
  useLayoutEffect(() => {
    if (!isPublicWeb()) return
    return watchWebReset(() => {
      window.history.replaceState(null, '', import.meta.env.BASE_URL + '#' + gameBase)
      window.location.reload()
    })
  }, [])
  const { i18n } = useTranslation()
  useLayoutEffect(() => {
    document.documentElement.lang = i18n.language
    return () => { document.documentElement.lang = 'pt-BR' }
  }, [i18n.language])
  const initializePremium = usePremiumStore((state) => state.initializePremium)
  useEffect(() => {
    if (!canDisplayAds()) return
    void initializePremium()
  }, [initializePremium])
  useEffect(() => {
    void initializeReviewPromptState()
  }, [])
  const browser = usesBrowserRoutes()
  const Router = browser ? BrowserRouter : HashRouter
  return <Router basename={browser ? undefined : gameBase}><FakeAdProvider><ScrollToTop /><PrivacyNotice /><FirstRunGuide /><AsyncErrorNotice />
    {ExperimentalRoomSessionProvider
      ? <Suspense fallback={<ScreenSkeleton variant="hub" />}>
          <ExperimentalRoomSessionProvider>
            <ActiveGameAwakeManager />
            <GlobalErrorBoundary><AppRoutes /></GlobalErrorBoundary>
          </ExperimentalRoomSessionProvider>
        </Suspense>
      : <><ActiveGameAwakeManager /><GlobalErrorBoundary><AppRoutes /></GlobalErrorBoundary></>}
  </FakeAdProvider></Router>
}
