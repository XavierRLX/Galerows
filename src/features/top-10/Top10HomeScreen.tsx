import { usesBrowserRoutes } from '../../app/appMode'
import { BookOpen, Play, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../../components/layout/Header'
import { Top10Dialog } from './Top10Dialog'
import { Button } from '../../components/ui/Button'

import { FavoriteGameButton } from '../games/FavoriteGameButton'
import { useTop10Store } from './top10.store'
import { useTop10Initialization } from './useTop10Initialization'
import { Top10Stage } from './Top10Stage'
import { useTop10Action } from './useTop10Action'

export function Top10HomeScreen() {
  const navigate = useNavigate()
  const [rulesOpen, setRulesOpen] = useState(false)
  const { deck, session, initialized, resumeError, discard } = useTop10Store()
  useTop10Initialization()
  const { run, busy, failure } = useTop10Action()
  const [confirm, setConfirm] = useState(false)
  return (
    <Top10Stage>
      <Header title="Galerows" backTo="/" action={<FavoriteGameButton gameId="top-10" />} />
      <section className="ten-center">
        <div className="ten-logo" aria-hidden>
          <span>02</span>
          <span>
            <Trophy size={42} />
            01
          </span>
          <span>03</span>
        </div>
        <h1 className="ten-title">
          Top <em>10</em>
        </h1>
        <p className="text-lg">
          Descubra as dez respostas.
          <br />
          Dispute o primeiro lugar.
        </p>
        <p className="ten-tag">
          2+ pessoas · {deck?.cards.length} cartas {usesBrowserRoutes() && '· offline'}
        </p>
        {session && (
          <Button variant="ghost" onClick={() => setConfirm(true)}>
            Descartar partida
          </Button>
        )}
        {(failure || resumeError) && <p role="alert">{failure || resumeError}</p>}
      </section>
      <footer>
        <Button
          className="ten-main"
          disabled={!initialized || busy}
          onClick={() =>
            navigate('/games/top-10/' + (!session ? 'setup' : session.phase === 'finished' ? 'result' : 'play'))
          }
        >
          <Play size={18} />
          {!session ? 'Jogar' : session.phase === 'finished' ? 'Ver resultado' : 'Continuar partida'}
        </Button>
        <Button variant="ghost" onClick={() => setRulesOpen(true)}>
          <BookOpen size={18} />
          Como jogar
        </Button>
      </footer>
      {rulesOpen && (
        <Top10Dialog title="Como jogar" close={() => setRulesOpen(false)}>
          <p>1. O mediador lê a pergunta. Só ele pode olhar o gabarito.</p>
          <p>
            2. A galera dá palpites em voz alta. O mediador toca na resposta e escolhe quem acertou. Ele não pontua
            nessa carta.
          </p>
          <p>
            3. O primeiro lugar vale 10 pontos e o décimo vale 1. A cada carta, o mediador muda. Vence quem somar
            mais pontos.
          </p>
        </Top10Dialog>
      )}
      {confirm && (
        <Top10Dialog title="Descartar partida?" close={() => setConfirm(false)}>
          <p>Você perderá os pontos desta partida.</p>
          <Button
            variant="danger"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await discard()
                setConfirm(false)
              })
            }
          >
            Descartar
          </Button>
        </Top10Dialog>
      )}
    </Top10Stage>
  )
}
