import { Crown, Eye, Lock, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../../components/layout/Header'
import { Button } from '../../components/ui/Button'

import { Top10Dialog } from './Top10Dialog'

import { AppLifecycle } from '../../lib/capacitor/app'
import { AppHaptics } from '../../lib/capacitor/haptics'
import type { Top10Rank } from './content/top10Content.types'
import {
  getCurrentTop10Card,
  getCurrentTop10Mediator,
  getEligibleTop10ScoringEntities,
  getTop10AnswerPoints,
  getTop10Entities,
  rankTop10Entities,
} from './top10.session'
import { useTop10Store } from './top10.store'
import { useTop10Initialization } from './useTop10Initialization'
import { Top10Stage } from './Top10Stage'
import { useTop10Action } from './useTop10Action'

export function Top10PlayScreen() {
  const navigate = useNavigate()
  const { deck, session, initialized, reveal, endCard, continueSummary } = useTop10Store()
  const { run, busy, failure } = useTop10Action()
  const [panel, setPanel] = useState<'key' | 'scores' | Top10Rank | null>(null)
  const close = () => setPanel(null)
  useTop10Initialization()
  useEffect(() => {
    if (initialized && !session) navigate('/games/top-10', { replace: true })
    if (session?.phase === 'finished') navigate('/games/top-10/result', { replace: true })
  }, [initialized, navigate, session])
  useEffect(() => {
    const listener = AppLifecycle.onAppStateChange((active) => {
      if (!active) close()
    })
    document.addEventListener('visibilitychange', close)
    window.addEventListener('pagehide', close)
    window.addEventListener('blur', close)
    return () => {
      void listener.then((dispose) => dispose())
      document.removeEventListener('visibilitychange', close)
      window.removeEventListener('pagehide', close)
      window.removeEventListener('blur', close)
    }
  }, [])
  if (!deck || !session || session.phase === 'finished') return <p role="status">Carregando partida…</p>
  const card = getCurrentTop10Card(session, deck)
  if (!card) return <Header title="Carta indisponível" backTo="/games/top-10" />
  const entities = getTop10Entities(session)
  const name = (id: string | null) => entities.find((e) => e.id === id)?.name
  const mediator = getCurrentTop10Mediator(session)
  const reveals = Object.values(session.revealedAnswers)
  const next = session.mediatorQueue[session.currentCardIndex + 1]
  const answers = [...card.answers].sort((a, b) => a.rank - b.rank)
  const selected = answers.find((a) => a.rank === panel)
  const scores = (summary = false) => (
    <ol>
      {rankTop10Entities(session).map((e) => (
        <li className="ten-row" key={e.id}>
          <strong>{e.name}</strong>
          {summary && (
            <span>+{reveals.reduce((total, r) => total + (r.entityId === e.id ? r.points : 0), 0)}</span>
          )}
          <b>{session.scores[e.id]} pts</b>
        </li>
      ))}
    </ol>
  )
  if (session.phase === 'round-summary')
    return (
      <Top10Stage>
        <Header title="Resumo da carta" backTo="/games/top-10" />
        <section className="ten-center">
          <Trophy className="ten-gold" size={48} />
          <h1>{card.theme}</h1>
          <p>
            {reveals.length}/10 reveladas · Mediador: {mediator?.name}
          </p>
          <div className="ten-box">
            <p className="ten-tag">Ganhos da carta e total</p>
            {scores(true)}
          </div>
          {card.curiosity && <p>{card.curiosity}</p>}
          {!!reveals.length && (
            <details>
              <summary>Ver respostas reveladas</summary>
              {reveals.map((r) => (
                <p key={r.rank}>
                  #{r.rank} {answers.find((a) => a.rank === r.rank)?.label} · {name(r.entityId) ?? 'Sem ponto'} +
                  {r.points}
                </p>
              ))}
            </details>
          )}
        </section>
        <footer>
          {failure && <p role="alert">{failure}</p>}
          {next && <p>Próximo mediador: {name(next)}</p>}
          <Button
            className="ten-main"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await continueSummary()
              })
            }
          >
            {next ? 'Próxima carta' : 'Ver resultado'}
          </Button>
        </footer>
      </Top10Stage>
    )
  const award = (rank: Top10Rank, id: string | null) =>
    void run(async () => {
      close()
      await reveal(rank, id)
      void AppHaptics.light()
    })
  const latest = reveals.sort((a, b) => a.revealedAt.localeCompare(b.revealedAt)).at(-1)
  return (
    <Top10Stage>
      <Header
        title={`Rodada ${session.currentCardIndex + 1}/${session.cardQueue.length}`}
        backTo="/games/top-10"
        action={
          <Button variant="secondary" onClick={() => setPanel('scores')}>
            Placar
          </Button>
        }
      />
      <section className="ten-play" key={session.currentCardIndex}>
        <div className="ten-tag">{card.theme}</div>
        <h1>{card.question}</h1>
        <p className="ten-host">
          <Crown size={17} /> Mediador: {mediator?.name}
        </p>
        <div className="ten-board" role="group" aria-label={`Ranking, ${reveals.length} de 10 reveladas`}>
          {answers.map(({ rank, label }) => {
            const r = session.revealedAnswers[rank]
            return (
              <button
                className={!r ? 'sealed' : r.points ? 'hit' : 'open'}
                key={rank}
                disabled={!r}
                onClick={() => setPanel(rank)}
              >
                <b>{String(rank).padStart(2, '0')}</b>
                {r ? (
                  <span>
                    {label}
                    <small>{r.entityId ? name(r.entityId) + ' +' + r.points : 'Sem ponto'}</small>
                  </span>
                ) : (
                  <>
                    <Lock aria-label="Resposta oculta" size={15} />
                    <span>{getTop10AnswerPoints(rank)} pt</span>
                  </>
                )}
              </button>
            )
          })}
        </div>
        <p role="status">
          {latest
            ? latest.entityId
              ? `${name(latest.entityId)} ganhou ${latest.points} ${latest.points === 1 ? 'ponto' : 'pontos'}`
              : `#${latest.rank} revelada sem ponto`
            : 'Só o mediador deve abrir o gabarito.'}
        </p>
      </section>
      <footer>
        {failure && <p role="alert">{failure}</p>}
        <div className="ten-actions">
          {reveals.length < 10 && (
            <Button className="ten-main" disabled={busy} onClick={() => setPanel('key')}>
              <Eye size={17} />
              Ver gabarito
            </Button>
          )}
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await endCard()
                void AppHaptics.medium()
              })
            }
          >
            Encerrar carta
          </Button>
        </div>
      </footer>
      {panel === 'scores' && (
        <Top10Dialog title="Placar" close={close}>
          {scores()}
        </Top10Dialog>
      )}
      {panel === 'key' && (
        <Top10Dialog key="list" title={`Só para ${mediator?.name}`} close={close}>
          <p>Toque na resposta para revelar.</p>
          {answers.map((a) => (
            <button
              key={a.rank}
              className="ten-row"
              disabled={!!session.revealedAnswers[a.rank]}
              onClick={() => setPanel(a.rank)}
            >
              <strong>
                {a.rank}. {a.label}
                {!!a.aliases?.length && (
                  <small className="block font-normal text-slate-300">{a.aliases.join(' · ')}</small>
                )}
              </strong>
              <b>
                {getTop10AnswerPoints(a.rank)} {a.rank === 10 ? 'ponto' : 'pontos'}
              </b>
            </button>
          ))}
        </Top10Dialog>
      )}
      {selected && (
        <Top10Dialog key={selected.rank} title={`#${selected.rank} · ${selected.label}`} close={close}>
          {session.revealedAnswers[selected.rank] && (
            <p>
              {name(session.revealedAnswers[selected.rank]?.entityId ?? null) ?? 'Sem ponto'} ·{' '}
              {session.revealedAnswers[selected.rank]?.points} pts
            </p>
          )}
          {selected.note && <p>{selected.note}</p>}
          {card.source && <p className="text-sm">Fonte: {card.source}</p>}
          {!session.revealedAnswers[selected.rank] && (
            <>
              <h2>Quem acertou?</h2>
              {getEligibleTop10ScoringEntities(session).map((e) => (
                <Button key={e.id} className="ten-main" disabled={busy} onClick={() => award(selected.rank, e.id)}>
                  {e.name} +{getTop10AnswerPoints(selected.rank)}
                </Button>
              ))}
              <Button variant="secondary" onClick={() => award(selected.rank, null)}>
                Revelar sem ponto
              </Button>
            </>
          )}
        </Top10Dialog>
      )}
    </Top10Stage>
  )
}
