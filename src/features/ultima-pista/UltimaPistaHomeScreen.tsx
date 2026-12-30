import { nextPending } from './ultimaPista.types'
import { ArrowLeft, Archive, CircleHelp, Layers, Shuffle, ListOrdered } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { FavoriteGameButton } from '../games/FavoriteGameButton'
import { useUltimaPistaStore } from './ultimaPista.store'
import { useUltimaPistaInitialization } from './useUltimaPistaInitialization'
import './case.css'

export function UltimaPistaHomeScreen() {
  useUltimaPistaInitialization()
  const { t } = useTranslation('ultima-pista')
  const navigate = useNavigate()
  const [query] = useSearchParams()
  const { progress, skipOnce, shuffleCards, orderCardsSequentially } = useUltimaPistaStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  if (!progress) return null
  const { cardOrder, solvedCardIds, orderMode } = progress
  const solved = solvedCardIds.length,
    total = cardOrder.length
  const pending = nextPending(progress, skipOnce) ?? nextPending(progress)
  const shuffled = orderMode === 'shuffled'
  const play = (view: string) =>
    navigate('/games/ultima-pista/play' + view, { state: { fromCaseHome: true } })
  async function order(action: () => Promise<void>) {
    setBusy(true)
    setError(false)
    try {
      await action()
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="up">
      <header>
        <button aria-label={t('back')} onClick={() => navigate('/')}>
          <ArrowLeft />
        </button>
        <span>{t('files')}</span>
        <FavoriteGameButton gameId="ultima-pista" />
      </header>
      <div className="up-cover">
        <div aria-hidden="true" />
        <h1>{t('name')}</h1>
        <p>{t('intro')}</p>
        <strong>{t('progress', { solved, total })}</strong>
        <progress max={total} value={solved} aria-label={t('progress', { solved, total })} />
      </div>
      <fieldset disabled={busy}>
        <div className="up-row">
          <button aria-pressed={!shuffled} onClick={() => shuffled && void order(orderCardsSequentially)}>
            <ListOrdered />
            {t('sequence')}
          </button>
          <button
            aria-pressed={shuffled}
            disabled={total < 2}
            onClick={() => !shuffled && void order(shuffleCards)}
          >
            <Shuffle />
            {t('shuffle')}
          </button>
        </div>
        {error && <p role="alert">{t('error')}</p>}
        {pending === undefined ? (
          <strong>{t('done')}</strong>
        ) : (
          <button className="primary" onClick={() => play('?draw=' + pending)}>
            {t(solved ? 'resume' : 'draw')}
          </button>
        )}
        <button onClick={() => play(query.has('card') ? '?card=' + query.get('card') : '')}>
          <Layers />
          {t('choose')}
        </button>
        <div className="up-row">
          <button onClick={() => play('?view=rules')}>
            <CircleHelp />
            {t('rules')}
          </button>
          <button onClick={() => play('?view=archive')}>
            <Archive />
            {t('archive')}
          </button>
        </div>
      </fieldset>
    </section>
  )
}
