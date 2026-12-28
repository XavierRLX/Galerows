import { isPublicWeb, publicAsset } from '../../app/appMode'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

export function HubHeader() {
  const { t } = useTranslation('hub')
  const navigate = useNavigate()
  return (
    <header className="hub-header">
      <h1 className="hub-visually-hidden">Galerows — {t('subtitle')}</h1>

      <nav className="hub-shortcuts" aria-label={t('shortcuts')}>
        <button
          type="button"
          className="hub-group-card"
          aria-label={t('myGroup')}
          aria-describedby="hub-group-hint"
          onClick={() => navigate('/players')}
        >
          <span className="hub-group-icon" aria-hidden="true">
            <img alt="" width="44" height="44" src={publicAsset('/assets/brand/galerows-mark.svg')} />
          </span>
          <span className="hub-group-copy">
            <strong>{t('myGroup')}</strong>
            <span id="hub-group-hint">{t(isPublicWeb() ? 'modes.shared' : 'groupLobbyHint')}</span>
          </span>
          <span className="hub-group-arrow" aria-hidden="true"><ArrowUpRight size={19} strokeWidth={2.6} /></span>
        </button>
      </nav>
    </header>
  )
}
