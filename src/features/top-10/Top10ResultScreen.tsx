import { Home, RotateCcw, Trophy } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../../components/layout/Header'
import { Button } from '../../components/ui/Button'

import { AppReviewCheckpoint } from '../play-store/AppReviewCheckpoint'
import { createIndividualGaleraMatchResult, createTeamGaleraMatchResult } from '../ranking/ranking.model'
import { recordGaleraMatchResult } from '../ranking/ranking.service'
import { getTop10Entities, getTop10Winners, rankTop10Entities } from './top10.session'
import { useTop10Store } from './top10.store'
import { useTop10Initialization } from './useTop10Initialization'
import { Top10Stage } from './Top10Stage'
import { useTop10Action } from './useTop10Action'

export function Top10ResultScreen() {
  const navigate = useNavigate()
  const { session, initialized, discard } = useTop10Store()
  useTop10Initialization()
  const { run, busy, failure } = useTop10Action()
  useEffect(() => {
    if (initialized && (!session || session.phase !== 'finished')) navigate('/games/top-10', { replace: true })
  }, [initialized, navigate, session])
  useEffect(() => {
    if (session?.phase !== 'finished') return
    const match =
      session.config.mode === 'teams'
        ? createTeamGaleraMatchResult({
            matchId: session.id,
            gameId: 'top-10',
            gameName: 'Top 10',
            finishedAt: session.updatedAt,
            participants: session.participants,
            teams: session.teams,
            scores: session.scores,
          })
        : createIndividualGaleraMatchResult({
            matchId: session.id,
            gameId: 'top-10',
            gameName: 'Top 10',
            finishedAt: session.updatedAt,
            entities: session.participants,
            scores: session.scores,
          })
    void recordGaleraMatchResult(match)
  }, [session])
  if (!session) return <div className="p-6 text-slate-400">Carregando resultado...</div>
  const ranking = rankTop10Entities(session)
  const entities = getTop10Entities(session)
  const winners = getTop10Winners(session)
  const topScore = session.scores[ranking[0]!.id]
  const hits = session.history.flatMap((c) => c.reveals).filter((r) => r.entityId)
  const { participants, teams, config } = session
  return (
    <Top10Stage>
      <AppReviewCheckpoint matchId={session.id} />
      <Header title="Fim de jogo" />
      <section className="ten-center">
        <Trophy size={64} className="ten-gold" />
        <h1>
          {!topScore ? 'Ninguém pontuou' : winners.length > 1 ? 'Temos um empate!' : `${winners[0]?.name} venceu!`}
        </h1>
        <p className="ten-tag">
          {hits.length} {hits.length === 1 ? 'acerto' : 'acertos'} · {hits.filter((r) => r.rank === 1).length} no
          topo
        </p>
        <ol className="ten-box">
          {ranking.map((entity) => {
            const score = session.scores[entity.id]
            const place = ranking.findIndex((e) => session.scores[e.id] === score) + 1
            return (
              <li className="ten-row" key={entity.id}>
                <b>{place}º</b>
                <strong>{entity.name}</strong>
                <b>{score} pontos</b>
              </li>
            )
          })}
        </ol>
        <details>
          <summary>Histórico</summary>
          {session.history.map((item, index) => (
            <article key={index}>
              <h2>{item.theme}</h2>
              <p>{item.question}</p>
              <p>
                Mediador: {entities.find((e) => e.id === item.mediatorEntityId)?.name} ·{' '}
                {item.reveals.filter((r) => r.entityId).length} acertos
              </p>
            </article>
          ))}
        </details>
      </section>
      <footer>
        {failure && <p role="alert">{failure}</p>}
        <Button
          className="ten-main"
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await discard()
              navigate('/games/top-10/setup', {
                replace: true,
                state: { replay: { participants, teams, config } },
              })
            })
          }
        >
          <RotateCcw size={18} />
          Jogar novamente
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await discard()
              navigate('/', { replace: true })
            })
          }
        >
          <Home size={18} />
          Voltar ao Hub
        </Button>
      </footer>
    </Top10Stage>
  )
}
