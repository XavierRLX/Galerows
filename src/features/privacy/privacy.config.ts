import { publicAsset, usesBrowserRoutes } from '../../app/appMode'
export const PRIVACY_NOTICE_VERSION = '2026-10-17'

export const DEFAULT_PRIVACY_POLICY_URL = 'https://xavierrlx.github.io/Galerows/privacy.html'

export const privacyPolicyUrl = usesBrowserRoutes()
  ? import.meta.env.VITE_PRIVACY_POLICY_URL || DEFAULT_PRIVACY_POLICY_URL
  : publicAsset('privacy.html')
