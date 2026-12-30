import { ArrowLeft, ChevronLeft, ChevronRight, LockKeyhole, Maximize2, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AppHaptics } from '../../lib/capacitor/haptics'
import { useUltimaPistaStore } from './ultimaPista.store'
import { nextPending, type UltimaPistaPhase, type UltimaPistaProgress } from './ultimaPista.types'
import type { UltimaPistaDeck } from './content/ultimaPistaContent.types'
import { useUltimaPistaInitialization } from './useUltimaPistaInitialization'
import { useCasePrivacy } from './useCasePrivacy'
import { CasePages, Pager } from './CasePages'
import './case.css'

export function UltimaPistaPlayScreen() {
  useUltimaPistaInitialization()
  const { deck, progress } = useUltimaPistaStore()
  const [params] = useSearchParams()
  if (!deck || !progress) return null
  return <CaseFlow key={params.toString()} deck={deck} progress={progress} params={params} />
}

function CaseFlow({
  deck,
  progress,
  params,
}: {
  deck: UltimaPistaDeck
  progress: UltimaPistaProgress
  params: URLSearchParams
}) {
  const { t } = useTranslation('ultima-pista')
  const navigate = useNavigate()
  const { solve, toggleSolved, resetProgress } = useUltimaPistaStore()
  const { cardOrder: ids, solvedCardIds: solved } = progress
  const total = ids.length
  const view = params.get('view')
  const draw = params.has('draw') && ids.includes(Number(params.get('draw')))
  const [id, setId] = useState(() =>
    draw
      ? Number(params.get('draw'))
      : params.has('card') && ids.includes(Number(params.get('card')))
        ? Number(params.get('card'))
        : (nextPending(progress) ?? ids[0]),
  )
  const [phase, go] = useState<UltimaPistaPhase>(
    view === 'archive' || view === 'rules' ? view : draw ? 'privacy-gate' : 'browsing',
  )
  const [origin, setOrigin] = useState<'home' | 'archive' | 'browsing' | 'playing'>(
    draw ? 'home' : 'browsing',
  )
  const [won, setWon] = useState(false)
  const [checked, setChecked] = useState<number[]>([])
  const [facts, setFacts] = useState(false)
  const [fact, setFact] = useState(0)
  const [archive, setArchive] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const start = useRef<number | null>(null)
  const header = useRef<HTMLElement>(null)
  const armed = useCasePrivacy(phase, go)
  const card = deck.cards.find((c) => c.id === id)
  const position = ids.indexOf(id)
  const next = nextPending(progress, id)
  const secret = phase === 'mediator-reading'
  const expanded = phase === 'expanded'
  const browsing = phase === 'browsing'
  const result = phase === 'result'
  const location = useLocation()
  const home = () =>
    location.state?.fromCaseHome ? navigate(-1) : navigate('/games/ultima-pista', { replace: true })
  function open(selected: number, from: typeof origin) {
    setId(selected)
    setOrigin(from)
    setChecked([])
    setFacts(false)
    setFact(0)
    setWon(false)
    go('privacy-gate')
    void AppHaptics.light()
  }
  function back() {
    if (busy) return
    setError(false)
    switch (phase) {
      case 'privacy-gate':
        return origin === 'home' ? home() : go(origin)
      case 'mediator-reading':
        return go('privacy-gate')
      case 'expanded':
      case 'guess':
        return go('playing')
      case 'confirm':
        return go('guess')
      case 'reset':
      case 'unmark':
        return go('archive')
      default:
        return home()
    }
  }
  useEffect(() => {
    function native(e: Event) {
      e.preventDefault()
      back()
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') return native(e)
      if (!browsing || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        move(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('galerows:back', native)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('galerows:back', native)
      window.removeEventListener('keydown', key)
    }
  })
  useLayoutEffect(() => {
    if (header.current?.parentElement) header.current.parentElement.scrollTop = 0
    header.current?.focus({ preventScroll: true })
  }, [phase, id])
  async function save(action: () => Promise<void>, to: UltimaPistaPhase) {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      await action()
      if (to === 'result') {
        setFacts(false)
        setFact(0)
      }
      go(to)
      void AppHaptics.light()
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  function move(offset: number) {
    setId(ids[(position + offset + total) % total])
    void AppHaptics.light()
  }
  if (!card) return null
  const label = secret ? t('private') : phase === 'archive' || phase === 'rules' ? t(phase) : t('name')
  const tab = (
    <div className="up-tab">
      <span>
        {t('position')} {position + 1} / {total}
      </span>
      <span>ID {id}</span>
    </div>
  )
  const isExit = phase === 'playing' || result
  const chooseEnd = (success: boolean) => {
    setWon(success)
    go('confirm')
  }
  return (
    <section className="up" data-phase={phase}>
      <header
        ref={header}
        tabIndex={-1}
        aria-label={[label, phase === 'archive' || phase === 'rules' ? '' : card.title]
          .filter(Boolean)
          .join(' · ')}
      >
        <button disabled={busy} aria-label={t(isExit ? 'exit' : 'back')} onClick={back}>
          {isExit ? <X /> : <ArrowLeft />}
        </button>
        <span>
          {secret && <LockKeyhole />}
          {label}
        </span>
        <small>
          {solved.length}/{total}
        </small>
      </header>
      {error && <p role="alert">{t('error')}</p>}
      {phase === 'rules' && (
        <>
          <ol className="up-center">
            {['intro', 'ask', 'tell'].map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ol>
          <button className="primary" onClick={home}>
            {t('back')}
          </button>
        </>
      )}
      {phase === 'archive' && (
        <>
          <div className="up-list" aria-live="polite">
            {ids.slice(archive * 4, archive * 4 + 4).map((key, i) => {
              const entry = deck.cards.find((c) => c.id === key)!
              return (
                <div key={key}>
                  <button onClick={() => open(key, 'archive')}>
                    <small>
                      {archive * 4 + i + 1} · ID {key} {solved.includes(key) && ' · ' + t('solved')}
                    </small>
                    {entry.title}
                  </button>
                  {solved.includes(key) && (
                    <button
                      aria-label={t('unmark') + ' · ' + entry.title}
                      onClick={() => {
                        setId(key)
                        go('unmark')
                      }}
                    >
                      {t('unmark')}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <Pager index={archive} total={Math.ceil(total / 4)} change={setArchive} />
          <button disabled={!solved.length} onClick={() => go('reset')}>
            {t('reset')}
          </button>
        </>
      )}
      {(phase === 'reset' || phase === 'unmark') && (
        <>
          <div className="up-center">
            <h1>{t(phase === 'reset' ? 'sure' : 'undo')}</h1>
            {phase === 'unmark' && card.title}
          </div>
          <button
            disabled={busy || !armed}
            className="primary"
            onClick={() => save(phase === 'reset' ? resetProgress : () => toggleSolved(id), 'archive')}
          >
            {t(phase === 'reset' ? 'reset' : 'unmark')}
          </button>
          <button disabled={busy} onClick={back}>
            {t('cancel')}
          </button>
        </>
      )}
      {phase === 'privacy-gate' && (
        <>
          <div className="up-center">
            <LockKeyhole size={40} />
            <h1>{t('pass')}</h1>
            <p>
              {card.title} · ID {id}
            </p>
            <p>{t('shield')}</p>
          </div>
          <button
            className="primary"
            disabled={!armed}
            onClick={(event) => {
              if (armed && !document.hidden && event.detail < 2) go('mediator-reading')
            }}
          >
            {t('unlock')}
          </button>
          <button onClick={back}>{t('cancel')}</button>
        </>
      )}
      {(browsing || phase === 'playing' || expanded) && (
        <>
          <article
            key={id}
            className={'up-paper' + (browsing ? ' stack' : '')}
            onPointerDown={(e) => {
              if (browsing && !(e.target as Element).closest('button')) {
                start.current = e.clientX
                e.currentTarget.setPointerCapture?.(e.pointerId)
              }
            }}
            onPointerCancel={() => {
              start.current = null
            }}
            onPointerUp={(e) => {
              if (browsing && start.current !== null && Math.abs(e.clientX - start.current) > 48)
                move(e.clientX < start.current ? 1 : -1)
              start.current = null
            }}
          >
            {!expanded && tab}
            <h1>{card.title}</h1>
            <CasePages key={deck.locale} text={card.prompt} front />
            {browsing ? solved.includes(id) && <strong>{t('solved')}</strong> : <strong>{t('hint')}</strong>}
          </article>
          {browsing ? (
            <div className="up-row arrows">
              <button disabled={total < 2} aria-label={t('prev')} onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <button className="primary" onClick={() => open(id, 'browsing')}>
                {t('open')}
              </button>
              <button disabled={total < 2} aria-label={t('forward')} onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
          ) : expanded ? (
            <button onClick={back}>{t('reduce')}</button>
          ) : (
            <>
              <div className="up-row">
                <button onClick={() => go('expanded')}>
                  <Maximize2 />
                  {t('expand')}
                </button>
                <button
                  onClick={() => {
                    setOrigin('playing')
                    go('privacy-gate')
                  }}
                >
                  {t('consult')}
                </button>
              </div>
              <button className="primary" onClick={() => go('guess')}>
                {t('end')}
              </button>
            </>
          )}
        </>
      )}
      {(secret || result) && (
        <>
          <article className="up-paper">
            {tab}
            {result ? (
              <strong className="stamp">{t(won ? 'solved' : 'revealed')}</strong>
            ) : (
              <h1>{card.title}</h1>
            )}
            <div className="up-row tabs">
              <button aria-pressed={!facts} onClick={() => setFacts(false)}>
                {t('story')}
              </button>
              <button aria-pressed={facts} onClick={() => setFacts(true)}>
                {t('facts')}
              </button>
            </div>
            {facts ? (
              <div className="up-facts" aria-live="polite">
                <label key={fact}>
                  {secret && (
                    <input
                      type="checkbox"
                      checked={checked.includes(fact)}
                      onChange={() =>
                        setChecked((old) =>
                          old.includes(fact) ? old.filter((i) => i !== fact) : [...old, fact],
                        )
                      }
                    />
                  )}
                  {card.essentialFacts[fact]}
                </label>
                <Pager index={fact} total={card.essentialFacts.length} change={setFact} />
              </div>
            ) : (
              <CasePages key={deck.locale} text={card.story} />
            )}
          </article>
          {secret ? (
            <button className="primary" onClick={() => go('playing')}>
              {t('show')}
            </button>
          ) : next !== undefined ? (
            <>
              <p>{t('swap')}</p>
              <button className="primary" onClick={() => open(next, 'home')}>
                {t('next')}
              </button>
            </>
          ) : (
            <>
              <strong>{t(solved.length === total ? 'done' : 'last')}</strong>
              <button className="primary" onClick={() => go('archive')}>
                {t('archive')}
              </button>
            </>
          )}
        </>
      )}
      {phase === 'guess' && (
        <>
          <div className="up-center">
            <h1>{t('guess')}</h1>
            <p>{card.title}</p>
          </div>
          <button className="primary" onClick={() => chooseEnd(true)}>
            {t('win')}
          </button>
          <button onClick={() => chooseEnd(false)}>{t('give')}</button>
          <button onClick={back}>{t('keep')}</button>
          <button onClick={home}>{t('exit')}</button>
        </>
      )}
      {phase === 'confirm' && (
        <>
          <div className="up-center">
            <strong>{t(won ? 'win' : 'give')}</strong>
            <h1>{t('confirm')}</h1>
          </div>
          <button
            disabled={!armed || busy}
            className="primary"
            onClick={() =>
              void save(async () => {
                if (won) await solve(id)
                useUltimaPistaStore.setState({ skipOnce: won ? undefined : id })
              }, 'result')
            }
          >
            {t('reveal')}
          </button>
          <button disabled={busy} onClick={back}>
            {t('cancel')}
          </button>
        </>
      )}
    </section>
  )
}
