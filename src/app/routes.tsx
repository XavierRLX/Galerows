import { usesBrowserRoutes } from './appMode'
import { lazy, Suspense } from 'react'
import { Capacitor } from '@capacitor/core'
import { lanNativeMvpAvailable } from '../features/multiplayer/lan/lanPlatform'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { ScreenSkeleton } from '../components/layout/ScreenSkeleton'
import { canDisplayAds } from '../features/ads/ads.visibility'
import { contentAdminEnabled } from '../features/content/contentAdmin'
import { HubScreen } from '../features/hub/HubScreen'
import { QuemSouEuPlayScreen } from '../features/quem-sou-eu/QuemSouEuPlayScreen'
import { QuemSouEuResultScreen } from '../features/quem-sou-eu/QuemSouEuResultScreen'
import { QuemSouEuSetupScreen } from '../features/quem-sou-eu/QuemSouEuSetupScreen'

const AdedonhaHomeScreen = lazy(() => import('../features/adedonha/AdedonhaHomeScreen').then((module) => ({ default: module.AdedonhaHomeScreen })))
const AdedonhaPlayScreen = lazy(() => import('../features/adedonha/AdedonhaPlayScreen').then((module) => ({ default: module.AdedonhaPlayScreen })))
const AdedonhaSetupScreen = lazy(() => import('../features/adedonha/AdedonhaSetupScreen').then((module) => ({ default: module.AdedonhaSetupScreen })))
const CidadeDormeHomeScreen = lazy(() => import('../features/cidade-dorme/CidadeDormeHomeScreen').then((module) => ({ default: module.CidadeDormeHomeScreen })))
const CidadeDormePlayScreen = lazy(() => import('../features/cidade-dorme/CidadeDormePlayScreen').then((module) => ({ default: module.CidadeDormePlayScreen })))
const CidadeDormeResultScreen = lazy(() => import('../features/cidade-dorme/CidadeDormeResultScreen').then((module) => ({ default: module.CidadeDormeResultScreen })))
const CidadeDormeSetupScreen = lazy(() => import('../features/cidade-dorme/CidadeDormeSetupScreen').then((module) => ({ default: module.CidadeDormeSetupScreen })))
const ContentAdminScreen = lazy(() => import('../features/content/ContentAdminScreen').then((module) => ({ default: module.ContentAdminScreen })))
const ImpostorDaPalavraHomeScreen = lazy(() => import('../features/impostor-da-palavra/ImpostorDaPalavraHomeScreen').then((module) => ({ default: module.ImpostorDaPalavraHomeScreen })))
const ImpostorDaPalavraPlayScreen = lazy(() => import('../features/impostor-da-palavra/ImpostorDaPalavraPlayScreen').then((module) => ({ default: module.ImpostorDaPalavraPlayScreen })))
const ImpostorDaPalavraResultScreen = lazy(() => import('../features/impostor-da-palavra/ImpostorDaPalavraResultScreen').then((module) => ({ default: module.ImpostorDaPalavraResultScreen })))
const ImpostorDaPalavraSetupScreen = lazy(() => import('../features/impostor-da-palavra/ImpostorDaPalavraSetupScreen').then((module) => ({ default: module.ImpostorDaPalavraSetupScreen })))
const MimicaHomeScreen = lazy(() => import('../features/mimica/MimicaHomeScreen').then((module) => ({ default: module.MimicaHomeScreen })))
const MimicaPlayScreen = lazy(() => import('../features/mimica/MimicaPlayScreen').then((module) => ({ default: module.MimicaPlayScreen })))
const MimicaResultScreen = lazy(() => import('../features/mimica/MimicaResultScreen').then((module) => ({ default: module.MimicaResultScreen })))
const MimicaSetupScreen = lazy(() => import('../features/mimica/MimicaSetupScreen').then((module) => ({ default: module.MimicaSetupScreen })))
const NemFerrandoHomeScreen = lazy(() => import('../features/nem-ferrando/NemFerrandoHomeScreen').then((module) => ({ default: module.NemFerrandoHomeScreen })))
const NemFerrandoPlayScreen = lazy(() => import('../features/nem-ferrando/NemFerrandoPlayScreen').then((module) => ({ default: module.NemFerrandoPlayScreen })))
const NemFerrandoResultScreen = lazy(() => import('../features/nem-ferrando/NemFerrandoResultScreen').then((module) => ({ default: module.NemFerrandoResultScreen })))
const NemFerrandoSetupScreen = lazy(() => import('../features/nem-ferrando/NemFerrandoSetupScreen').then((module) => ({ default: module.NemFerrandoSetupScreen })))
const PremiumScreen = lazy(() => import('../features/premium/PremiumScreen').then((module) => ({ default: module.PremiumScreen })))
const PistaUnicaHomeScreen = lazy(() => import('../features/pista-unica/PistaUnicaHomeScreen').then((module) => ({ default: module.PistaUnicaHomeScreen })))
const PistaUnicaPlayScreen = lazy(() => import('../features/pista-unica/PistaUnicaPlayScreen').then((module) => ({ default: module.PistaUnicaPlayScreen })))
const PistaUnicaResultScreen = lazy(() => import('../features/pista-unica/PistaUnicaResultScreen').then((module) => ({ default: module.PistaUnicaResultScreen })))
const PistaUnicaSetupScreen = lazy(() => import('../features/pista-unica/PistaUnicaSetupScreen').then((module) => ({ default: module.PistaUnicaSetupScreen })))
const GameTools = lazy(() => import('../features/game-tools/GameTools'))
const PlayersScreen = lazy(() => import('../features/players/PlayersScreen').then((module) => ({ default: module.PlayersScreen })))
const GuideScreen = lazy(() => import('../features/onboarding/GuideScreen').then((module) => ({ default: module.GuideScreen })))
const LanHelpScreen = lazy(() => import('../features/multiplayer/lan/LanHelpScreen').then((module) => ({ default: module.LanHelpScreen })))
const PrivacyScreen = lazy(() => import('../features/privacy/PrivacyScreen').then((module) => ({ default: module.PrivacyScreen })))
const QuemSouEuHomeScreen = lazy(() => import('../features/quem-sou-eu/QuemSouEuHomeScreen').then((module) => ({ default: module.QuemSouEuHomeScreen })))
const RankingScreen = lazy(() => import('../features/ranking/RankingScreen').then((module) => ({ default: module.RankingScreen })))
const SettingsScreen = lazy(() => import('../features/settings/SettingsScreen').then((module) => ({ default: module.SettingsScreen })))
const TabooHomeScreen = lazy(() => import('../features/taboo/TabooHomeScreen').then((module) => ({ default: module.TabooHomeScreen })))
const TabooPlayScreen = lazy(() => import('../features/taboo/TabooPlayScreen').then((module) => ({ default: module.TabooPlayScreen })))
const TabooResultScreen = lazy(() => import('../features/taboo/TabooResultScreen').then((module) => ({ default: module.TabooResultScreen })))
const TabooSetupScreen = lazy(() => import('../features/taboo/TabooSetupScreen').then((module) => ({ default: module.TabooSetupScreen })))
const Top10HomeScreen = lazy(() => import('../features/top-10/Top10HomeScreen').then((module) => ({ default: module.Top10HomeScreen })))
const Top10PlayScreen = lazy(() => import('../features/top-10/Top10PlayScreen').then((module) => ({ default: module.Top10PlayScreen })))
const Top10ResultScreen = lazy(() => import('../features/top-10/Top10ResultScreen').then((module) => ({ default: module.Top10ResultScreen })))
const Top10SetupScreen = lazy(() => import('../features/top-10/Top10SetupScreen').then((module) => ({ default: module.Top10SetupScreen })))
const UltimaPistaHomeScreen = lazy(() => import('../features/ultima-pista/UltimaPistaHomeScreen').then((module) => ({ default: module.UltimaPistaHomeScreen })))
const UltimaPistaPlayScreen = lazy(() => import('../features/ultima-pista/UltimaPistaPlayScreen').then((module) => ({ default: module.UltimaPistaPlayScreen })))
const LanDiagnosticScreen = usesBrowserRoutes() && import.meta.env.VITE_LAN_DIAGNOSTICS === '1'
  ? lazy(() => import('../features/multiplayer/lan/LanDiagnosticScreen').then((module) => ({ default: module.LanDiagnosticScreen })))
  : null
const LanCoreProbeScreen = usesBrowserRoutes() && import.meta.env.VITE_LAN_CORE_PROBE === '1'
  ? lazy(() => import('../features/multiplayer/lan/LanCoreProbeScreen').then((module) => ({ default: module.LanCoreProbeScreen })))
  : null
const LanPersistentLobbyScreen = (import.meta.env.DEV || import.meta.env.VITE_WEB_ROOMS === '1') && !Capacitor.isNativePlatform()
  ? lazy(() => import('../features/multiplayer/web/WebLobby'))
  : Capacitor.isNativePlatform() && import.meta.env.VITE_LAN_PERSISTENT_LOBBY_UI === '1' && lanNativeMvpAvailable()
  ? lazy(() => import('../features/multiplayer/lan/lobby/LanPersistentLobbyScreen').then(module => ({ default: module.LanPersistentLobbyScreen })))
  : null
const LanPersistentRoomProbeScreen = import.meta.env.VITE_LAN_ROOM_V2_PROBE === '1' && lanNativeMvpAvailable()
  ? lazy(() => import('../features/multiplayer/lan/LanPersistentRoomProbeScreen').then((module) => ({ default: module.LanPersistentRoomProbeScreen })))
  : null
const LanRoomScreen = import.meta.env.VITE_LAN_ROOM_UI === '1' && lanNativeMvpAvailable()
  ? lazy(() => import('../features/multiplayer/lan/LanRoomScreen').then((module) => ({ default: module.LanRoomScreen })))
  : null

// Visual sandbox only: never bundled into a release or connected to a LAN room.
const ImpostorPrototype = import.meta.env.DEV
  ? lazy(() => import('../features/multiplayer/lan/prototypes/ImpostorPrototype'))
  : null
const CidadeDormePrototype = import.meta.env.DEV
  ? lazy(() => import('../features/multiplayer/lan/prototypes/CidadeDormePrototype'))
  : null

function RouteLoading() {
  return <ScreenSkeleton variant="screen" />
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        {ImpostorPrototype && <>
          <Route path="/__prototype/impostor-room" element={<ImpostorPrototype screen="room" />} />
          <Route path="/__prototype/impostor-game" element={<ImpostorPrototype screen="game" />} />
          <Route path="/__prototype/impostor-result" element={<ImpostorPrototype screen="result" />} />
        </>}
        {CidadeDormePrototype && <Route path="/__prototype/cidade-dorme" element={<CidadeDormePrototype />} />}
        {LanDiagnosticScreen ? <Route path="/__lan-diagnostic" element={<LanDiagnosticScreen />} /> : null}
        {LanCoreProbeScreen ? <Route path="/__lan-core" element={<LanCoreProbeScreen />} /> : null}
        {LanPersistentRoomProbeScreen ? <Route path="/__lan-room-v2" element={<LanPersistentRoomProbeScreen />} /> : null}
        {LanPersistentLobbyScreen ? <Route path="/__lan-lobby-v2" element={<LanPersistentLobbyScreen />} /> : null}
        {LanPersistentLobbyScreen ? <Route path="/__lan-lobby-v2/entrar" element={<LanPersistentLobbyScreen initialMode="join" />} /> : null}
        {LanPersistentLobbyScreen ? <Route path="/__lan-lobby-v2/criar" element={<LanPersistentLobbyScreen initialMode="create" />} /> : null}
        {LanRoomScreen ? <Route path="/__lan-room" element={<LanRoomScreen />} /> : null}
        <Route element={<AppShell />}>
          <Route index element={<HubScreen />} />
          <Route path="settings" element={<SettingsScreen />} />
          <Route path="settings/privacy" element={<PrivacyScreen />} />
          <Route path="settings/guide" element={<GuideScreen />} />
          {usesBrowserRoutes() && <Route path="settings/multiplayer-help" element={<LanHelpScreen />} />}
          {canDisplayAds() ? <Route path="premium" element={<PremiumScreen />} /> : null}
          <Route path="games/pista-unica" element={<PistaUnicaHomeScreen />} />
          <Route path="games/pista-unica/setup" element={<PistaUnicaSetupScreen />} />
          <Route path="games/pista-unica/play" element={<PistaUnicaPlayScreen />} />
          <Route path="games/pista-unica/result" element={<PistaUnicaResultScreen />} />
          <Route path="kit/:tool?" element={<GameTools />} />
          <Route path="players" element={<PlayersScreen />} />
          <Route path="players/ranking" element={<RankingScreen />} />
          {contentAdminEnabled ? <Route path="admin/content" element={<ContentAdminScreen />} /> : null}
          <Route path="games/top-10" element={<Top10HomeScreen />} />
          <Route path="games/top-10/setup" element={<Top10SetupScreen />} />
          <Route path="games/top-10/play" element={<Top10PlayScreen />} />
          <Route path="games/top-10/result" element={<Top10ResultScreen />} />
          <Route path="games/ultima-pista" element={<UltimaPistaHomeScreen />} />
          <Route path="games/ultima-pista/rules" element={<Navigate replace to="/games/ultima-pista" />} />
          <Route path="games/ultima-pista/play" element={<UltimaPistaPlayScreen />} />
          <Route path="games/nem-ferrando" element={<NemFerrandoHomeScreen />} />
          <Route path="games/nem-ferrando/setup" element={<NemFerrandoSetupScreen />} />
          <Route path="games/nem-ferrando/play" element={<NemFerrandoPlayScreen />} />
          <Route path="games/nem-ferrando/result" element={<NemFerrandoResultScreen />} />
          <Route path="games/impostor-da-palavra" element={<ImpostorDaPalavraHomeScreen />} />
          <Route path="games/impostor-da-palavra/setup" element={<ImpostorDaPalavraSetupScreen />} />
          <Route path="games/impostor-da-palavra/play" element={<ImpostorDaPalavraPlayScreen />} />
          <Route path="games/impostor-da-palavra/result" element={<ImpostorDaPalavraResultScreen />} />
          <Route path="games/taboo" element={<TabooHomeScreen />} />
          <Route path="games/taboo/setup" element={<TabooSetupScreen />} />
          <Route path="games/taboo/play" element={<TabooPlayScreen />} />
          <Route path="games/taboo/result" element={<TabooResultScreen />} />
          <Route path="games/mimica" element={<MimicaHomeScreen />} />
          <Route path="games/mimica/setup" element={<MimicaSetupScreen />} />
          <Route path="games/mimica/play" element={<MimicaPlayScreen />} />
          <Route path="games/mimica/result" element={<MimicaResultScreen />} />
          <Route path="games/quem-sou-eu" element={<QuemSouEuHomeScreen />} />
          <Route path="games/quem-sou-eu/setup" element={<QuemSouEuSetupScreen />} />
          <Route path="games/quem-sou-eu/play" element={<QuemSouEuPlayScreen />} />
          <Route path="games/quem-sou-eu/result" element={<QuemSouEuResultScreen />} />
          <Route path="games/adedonha" element={<AdedonhaHomeScreen />} />
          <Route path="games/adedonha/setup" element={<AdedonhaSetupScreen />} />
          <Route path="games/adedonha/play" element={<AdedonhaPlayScreen />} />
          <Route path="games/cidade-dorme" element={<CidadeDormeHomeScreen />} />
          <Route path="games/cidade-dorme/setup" element={<CidadeDormeSetupScreen />} />
          <Route path="games/cidade-dorme/play" element={<CidadeDormePlayScreen />} />
          <Route path="games/cidade-dorme/result" element={<CidadeDormeResultScreen />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
