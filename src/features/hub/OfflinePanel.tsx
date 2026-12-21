import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { watchOffline, type OfflineState } from '../../app/offline'

export function OfflinePanel() {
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
  const action = phase === 'idle' ? 'prepare' : phase === 'ready' || phase === 'updateFailed' ? 'check' : 'retry'
  return <div className="hub-offline" data-offline={phase}>
    <span role="status">{t(`offlinePack.${phase}`)} {busy && total ? `${count}/${total}` : ''}</span>
    {!busy && !['unsupported', 'waiting', 'reopen'].includes(phase) &&
      <button type="button" onClick={() => void session.current?.prepare()}>{t(`offlinePack.${action}`)}</button>}
  </div>
}
