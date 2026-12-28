import { useEffect, useRef, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { watchOffline, type OfflineState } from '../../app/offline'
import './offline-panel.css'

export function OfflinePanel({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation('hub')
  const [state, show] = useState<OfflineState>({ phase: 'checking' })
  const session = useRef<ReturnType<typeof watchOffline>>(undefined)
  useEffect(() => {
    const current = watchOffline(show)
    session.current = current
    return () => current?.stop()
  }, [])
  const { phase, count, total } = state
  const busy = phase === 'checking' || phase === 'saving'
  const action = phase === 'idle' || phase === 'unsupported' ? 'prepare' : phase === 'ready' || phase === 'updateFailed' ? 'check' : 'retry'
  const unavailable = phase === 'unsupported'
  const status = unavailable && !window.isSecureContext ? 'requiresHttps' : compact && phase === 'idle' ? 'compactIdle' : phase
  const actionLabel = t(`offlinePack.${action}`)
  return <div className={compact ? "hub-offline hub-offline-compact" : "hub-offline"} data-offline={phase}>
    <span role="status">{t(`offlinePack.${status}`)} {busy && total ? `${count}/${total}` : ''}</span>
    {!busy && !(compact && phase === 'ready') && !['waiting', 'reopen'].includes(phase) &&
      <button type="button" disabled={unavailable} aria-label={actionLabel} title={actionLabel}
        className={compact ? 'hub-offline-icon' : undefined} onClick={() => void session.current?.prepare()}>
        {action === 'prepare' ? <Download aria-hidden="true" size={compact ? 18 : 15} /> : <RefreshCw aria-hidden="true" size={compact ? 18 : 15} />}
        {!compact && actionLabel}
      </button>}
  </div>
}
