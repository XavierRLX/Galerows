import { Capacitor } from '@capacitor/core'
import { lazy, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Dices,
  Disc3,
  Users,
  Paintbrush,
  NotebookPen,
  Trophy,
  Timer,
  Coins,
  WholeWord as Numbers,
  Maximize,
  Minimize,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import i18n from '../../i18n'
import pt from '../../i18n/locales/pt-BR/kit.json'
import en from '../../i18n/locales/en-US/kit.json'
import es from '../../i18n/locales/es-419/kit.json'
import { KitIcon } from './KitIcon'
import { useDeadline } from './timerStore'
import './kit.css'
for (const [locale, strings] of Object.entries({ 'pt-BR': pt, 'en-US': en, 'es-419': es }))
  i18n.addResourceBundle(locale, 'kit', strings)
const tools = [
  ['dados', Dices, lazy(() => import('./Dice'))],
  ['roleta', Disc3, lazy(() => import('./Wheel'))],
  ['times', Users, lazy(() => import('./Teams'))],
  ['lousa', Paintbrush, lazy(() => import('./Board'))],
  ['notas', NotebookPen, lazy(() => import('./Notes'))],
  ['placar', Trophy, lazy(() => import('./Score'))],
  ['tempo', Timer, lazy(() => import('./Time'))],
  ['moeda', Coins, lazy(() => import('./Coin'))],
  ['letras-numeros', Numbers, lazy(() => import('./Letters'))],
] as const
let last = ''
export default function GameTools() {
  const { t } = useTranslation('kit')
  const { tool } = useParams()
  const expired = useDeadline()
  const location = useLocation(),
    navigate = useNavigate()
  const Screen = tools.find(([id]) => id === tool)?.[2]
  const full = location.search === '?full'
  useEffect(() => {
    if (!tool && last) {
      document.getElementById('tool-' + last)?.focus({ preventScroll: true })
      last = ''
    }
  }, [tool])
  function back() {
    if (location.state?.expanded || location.state?.fromKit || location.state?.fromHub) navigate(-1)
    else navigate(full ? location.pathname : tool ? '/kit' : '/', { replace: true })
  }
  useEffect(() => {
    function handle(event: Event) {
      if (event.type === 'keydown' && (event as KeyboardEvent).key !== 'Escape') return
      event.preventDefault()
      back()
    }
    window.addEventListener('galerows:back', handle)
    window.addEventListener('keydown', handle)
    return () => {
      window.removeEventListener('galerows:back', handle)
      window.removeEventListener('keydown', handle)
    }
  })
  return (
    <section data-tool={tool} className={'kit ' + Capacitor.getPlatform() + (full ? ' expanded' : '')}>
      <header className="line">
        <button aria-label={t('back')} onClick={back}>
          <ArrowLeft />
        </button>
        <h1>{t(Screen && tool ? tool : 'title')}</h1>
        {!Screen ? (
          <KitIcon large />
        ) : (
          (tool === 'tempo' || tool === 'lousa') && (
            <button
              aria-label={t(full ? 'shrink' : 'expand')}
              onClick={() => (full ? back() : navigate('?full', { state: { expanded: true } }))}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )
        )}
      </header>
      {expired && tool !== 'tempo' && (
        <p role="status" className="alarm">
          {t('expired')}
        </p>
      )}
      {Screen ? (
        <Screen />
      ) : (
        <>
          <p>{t('subtitle')}</p>
          <nav className="kit-grid">
            {tools.map(([id, Icon]) => (
              <button
                id={'tool-' + id}
                key={id}
                onClick={() => {
                  last = id
                  navigate('/kit/' + id, { state: { fromKit: true } })
                }}
              >
                <Icon aria-hidden="true" />
                {t(id)}
              </button>
            ))}
          </nav>
        </>
      )}
    </section>
  )
}
