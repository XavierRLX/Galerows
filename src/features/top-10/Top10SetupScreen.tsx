import { Settings2, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Header } from '../../components/layout/Header'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { cn } from '../../lib/utils/cn'
import { useFakeAd } from '../ads/useFakeAd'
import { createId } from '../../lib/utils/createId'
import { createGuestParticipant, normalizePlayerName } from '../players/players.model'
import { usePlayersStore } from '../players/players.store'
import type { GameParticipant } from '../players/players.types'
import { useTop10Store } from './top10.store'
import type { Top10Session, Top10Mode, Top10RoundsPerEntity, Top10Team } from './top10.types'
import { useTop10Initialization } from './useTop10Initialization'
import { Top10Stage } from './Top10Stage'
import { useTop10Action } from './useTop10Action'

const roundOptions: Top10RoundsPerEntity[] = [1, 2, 3]

export function Top10SetupScreen() {
  const navigate = useNavigate()
  const { showFakeAd } = useFakeAd()
  const { group, hydrated, load } = usePlayersStore()
  const { deck, start } = useTop10Store()
  const replay = useLocation().state?.replay as Pick<Top10Session, 'config' | 'participants' | 'teams'> | undefined
  const rosterId = (id: string) => replay?.participants.find((p) => p.id === id)?.sourcePlayerId ?? id
  const [mode, setMode] = useState<Top10Mode>(replay?.config.mode ?? 'individual')
  const [roundsPerEntity, setRoundsPerEntity] = useState<Top10RoundsPerEntity>(replay?.config.roundsPerEntity ?? 1)
  const [firstMediatorId, setFirstMediatorId] = useState(rosterId(replay?.config.firstMediatorId ?? ''))
  const [selectedIds, setSelectedIds] = useState<string[]>(
    replay?.participants.filter((p) => !p.isGuest).map((p) => p.sourcePlayerId ?? p.id) ?? [],
  )
  const [guests, setGuests] = useState<GameParticipant[]>(replay?.participants.filter((p) => p.isGuest) ?? [])
  const [guestName, setGuestName] = useState('')
  const [roster, setRoster] = useState<Top10Team[]>(() =>
    replay?.teams.length
      ? replay.teams.map((t) => ({ ...t, memberIds: t.memberIds.map(rosterId) }))
      : ['Azul', 'Rubi'].map((name) => ({ id: createId('team'), name, memberIds: [] })),
  )
  const [error, setError] = useState('')
  useTop10Initialization()
  const { busy, run, failure } = useTop10Action()
  useEffect(() => {
    if (!hydrated) void load()
  }, [hydrated, load])
  const selectedPlayers = useMemo(
    () => group?.players.filter((player) => selectedIds.includes(player.id)) ?? [],
    [group, selectedIds],
  )
  const participants = useMemo(
    () => [...selectedPlayers.map((p) => ({ ...p, sourcePlayerId: p.id, isGuest: false })), ...guests],
    [guests, selectedPlayers],
  )
  // Keep saved player IDs stable across edits. Unassigned players alternate between teams.
  const teamOf = (id: string, index: number) =>
    roster.find((t) => t.memberIds.includes(id))?.id ?? roster[index % roster.length]!.id
  const teams = roster.map((t) => ({
    ...t,
    name: normalizePlayerName(t.name),
    memberIds: participants.filter((p, i) => teamOf(p.id, i) === t.id).map((p) => p.id),
  }))
  const mediatorOptions = mode === 'individual' ? participants : teams
  const effectiveFirstMediatorId = mediatorOptions.some((entity) => entity.id === firstMediatorId)
    ? firstMediatorId
    : mediatorOptions[0]?.id
  const count = selectedPlayers.length + guests.length
  const teamsReady = teams.every((t) => t.name && t.memberIds.length)
  const toggle = (id: string) =>
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      return count < 12 ? [...current, id] : current
    })
  const addGuest = () => {
    const name = normalizePlayerName(guestName)
    if (!name) {
      setError('Informe o nome do convidado.')
      return
    }
    const names = [...selectedPlayers.map((player) => player.name), ...guests.map((guest) => guest.name)].map(
      (item) => item.toLocaleLowerCase('pt-BR'),
    )
    if (names.includes(name.toLocaleLowerCase('pt-BR'))) {
      setError('Os jogadores precisam ter nomes diferentes.')
      return
    }
    if (count >= 12) {
      setError('O limite é de 12 jogadores.')
      return
    }
    setGuests((current) => [...current, createGuestParticipant(name)])
    setGuestName('')
    setError('')
  }
  const begin = async () => {
    if (mode === 'individual' && (participants.length < 2 || participants.length > 12)) {
      setError('Selecione entre 2 e 12 jogadores.')
      return
    }
    if (mode === 'teams' && !teamsReady) {
      setError('Monte pelo menos 2 equipes e coloque cada jogador em uma delas.')
      return
    }
    if (!effectiveFirstMediatorId) {
      setError('Selecione quem começa mediando.')
      return
    }
    await start(participants, mode === 'teams' ? teams : [], {
      mode,
      roundsPerEntity,
      firstMediatorId: effectiveFirstMediatorId,
    })
    await showFakeAd({ placement: 'start-match' })
    navigate('/games/top-10/play')
  }
  const canStart = (mode === 'individual' ? count >= 2 : teamsReady) && Boolean(effectiveFirstMediatorId)

  return (
    <Top10Stage>
      <Header backTo="/games/top-10" title="Monte sua mesa" />
      <section className="ten-setup">
        <div className="grid grid-cols-2 gap-2">
          {(['individual', 'teams'] as const).map((m) => (
            <Button
              key={m}
              aria-pressed={m === mode}
              variant="secondary"
              onClick={() => {
                setMode(m)
                setError('')
              }}
            >
              {m === 'individual' ? 'Individual' : 'Equipes'}
            </Button>
          ))}
        </div>

        <section className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black">Jogadores</h1>
              <p className="text-sm text-slate-400">{count}/12 selecionados</p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/players')}>
              <Settings2 size={18} />
              Minha Galera
            </Button>
          </div>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              addGuest()
            }}
          >
            <input
              aria-label="Nome do convidado"
              className="min-h-12 min-w-0 flex-1 rounded-2xl border border-white/15 bg-white/5 px-4"
              maxLength={32}
              placeholder="Nome do convidado"
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
            />
            <Button className="bg-[#991b1b] text-white hover:bg-[#b91c1c]" type="submit">
              <UserPlus size={18} />
              Adicionar
            </Button>
          </form>
          {group?.players.length ? (
            <Card className="mt-2 max-h-40 overflow-auto">
              {group.players.map((player) => {
                const selected = selectedIds.includes(player.id)
                return (
                  <button
                    aria-pressed={selected}
                    className={cn(
                      'flex min-h-14 w-full items-center gap-3 border-b border-white/10 px-4 text-left last:border-0',
                      selected && 'bg-red-900/20 text-red-200',
                    )}
                    key={player.id}
                    onClick={() => toggle(player.id)}
                    type="button"
                  >
                    <span
                      className={cn(
                        'flex size-6 items-center justify-center rounded-full border',
                        selected ? 'border-red-300 bg-red-700 text-white' : 'border-white/20',
                      )}
                    >
                      {selected ? '✓' : ''}
                    </span>
                    <span className="font-bold">{player.name}</span>
                  </button>
                )
              })}
            </Card>
          ) : null}
          {guests.map((guest) => (
            <div className="mt-2 flex items-center justify-between rounded-2xl bg-red-950/30 px-4" key={guest.id}>
              <span className="font-bold">
                {guest.name} <small className="text-red-300">convidado</small>
              </span>
              <Button
                aria-label={`Remover ${guest.name}`}
                size="icon"
                variant="ghost"
                onClick={() => setGuests((current) => current.filter((item) => item.id !== guest.id))}
              >
                ×
              </Button>
            </div>
          ))}
        </section>
        {mode === 'teams' && (
          <div className="ten-options">
            <h2>Equipes</h2>
            <div className="grid grid-cols-2 gap-2">
              {roster.map((team, i) => (
                <div key={team.id} className="flex">
                  <input
                    className="w-full min-w-0 rounded-xl bg-white/10 p-2"
                    aria-label={`Nome da equipe ${i + 1}`}
                    maxLength={32}
                    value={team.name}
                    onChange={(e) => {
                      setRoster(roster.map((t) => (t.id === team.id ? { ...t, name: e.target.value } : t)))
                      setError('')
                    }}
                  />
                  {roster.length > 2 && (
                    <Button
                      variant="ghost"
                      aria-label={`Remover equipe ${team.name}`}
                      onClick={() => setRoster(roster.filter((t) => t.id !== team.id))}
                    >
                      ×
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {roster.length < count && (
              <Button
                variant="secondary"
                onClick={() =>
                  setRoster([
                    ...roster,
                    { id: createId('team'), name: `Equipe ${roster.length + 1}`, memberIds: [] },
                  ])
                }
              >
                + Equipe
              </Button>
            )}
            {participants.map((p, i) => (
              <label key={p.id}>
                {p.name}
                <select
                  value={teamOf(p.id, i)}
                  onChange={(e) =>
                    setRoster(
                      roster.map((t) => ({
                        ...t,
                        memberIds:
                          t.id === e.target.value
                            ? [...t.memberIds, p.id]
                            : t.memberIds.filter((id) => id !== p.id),
                      })),
                    )
                  }
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {!teamsReady && <p>Preencha os nomes e deixe ao menos uma pessoa em cada equipe.</p>}
          </div>
        )}
        <div className="ten-options">
          {mediatorOptions.length > 0 && (
            <label>
              Primeiro mediador
              <select value={effectiveFirstMediatorId} onChange={(e) => setFirstMediatorId(e.target.value)}>
                {mediatorOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Rodadas por {mode === 'individual' ? 'pessoa' : 'equipe'}
            <select
              value={roundsPerEntity}
              onChange={(e) => setRoundsPerEntity(Number(e.target.value) as Top10RoundsPerEntity)}
            >
              {roundOptions.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <footer>
        {(error || failure) && <p role="alert">{error || failure}</p>}
        <Button className="ten-main" disabled={!canStart || busy || !deck} onClick={() => void run(begin)}>
          Iniciar jogo {canStart && `· ${mediatorOptions.length * roundsPerEntity} cartas`}
        </Button>
      </footer>
    </Top10Stage>
  )
}
