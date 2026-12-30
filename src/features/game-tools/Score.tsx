import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { toolStore } from './store'
import { Entries } from './Entries'
import { Frame, Field, History, Check } from './Ui'
import { label } from './participants'
import { integer } from './rules'
import { scoreSchema, fresh, standing, undo } from './score.model'
const store = toolStore('placar', scoreSchema, {
  ...fresh,
  teams: false,
  list: [],
  draft: '',
  step: '1',
  goal: '',
  started: false,
})
export default function Score() {
  const state = store.useTool(),
    { data: d, patch } = state,
    { t } = useTranslation('kit')
  const { ranks, leaders, ended } = standing(d)
  const step = integer(d.step)
  const valid = d.list.length >= 2 && d.list.every((p) => p.name.trim()) && (!d.goal || integer(d.goal))
  function mark(id: string, points: number) {
    void patch({ moves: [...d.moves, { id, points, round: d.round }] })
  }
  function restart(started: boolean) {
    if (confirm(t('resetConfirm'))) void patch({ ...fresh, started })
  }
  const names = new Map(d.list.map((p) => [p.id, label(p, d.list)]))
  return (
    <Frame state={state}>
      {!d.started ? (
        <>
          <Check label={t('byTeam')} value={d.teams} set={(teams) => patch({ teams })} />
          <Entries
            colors={d.teams}
            list={d.list}
            set={(list) => patch({ list })}
            draft={d.draft}
            edit={(draft) => patch({ draft })}
          />
          <Field numeric label={t('goal')} value={d.goal} onChange={(goal) => patch({ goal })} />
          {!valid && <p>{t('scoreError')}</p>}
          <Button disabled={!valid} onClick={() => patch({ started: true })}>
            {t('start')}
          </Button>
        </>
      ) : (
        <>
          <h2>
            {t('round')} {d.round}
            {d.goal && ' · ' + t('target') + ' ' + d.goal}
          </h2>
          {ended ? (
            <output>
              {t(leaders.length > 1 ? 'tie' : 'winner')} · {leaders.map((p) => names.get(p.id)).join(', ')}
            </output>
          ) : (
            <>
              <Field numeric label={t('points')} value={d.step} onChange={(step) => patch({ step })} />
              {!step && <p role="alert">{t('positive')}</p>}
              {d.list.map((p) => (
                <article key={p.id} style={d.teams ? { borderLeft: '6px solid ' + p.color } : undefined}>
                  <h2>{names.get(p.id)}</h2>
                  <div className="line" style={{ justifyContent: 'space-between' }}>
                    {[-1, 1].map((sign) => (
                      <button
                        key={sign}
                        style={{ order: sign }}
                        disabled={!step}
                        aria-label={(sign === 1 ? '+' : '−') + d.step + ' ' + names.get(p.id)}
                        onClick={() => mark(p.id, sign * step!)}
                      >
                        {sign === 1 ? '+' : '−'}
                        {d.step}
                      </button>
                    ))}
                    <strong style={{ fontSize: '1.8rem' }}>{ranks.find((r) => r.id === p.id)?.score}</strong>
                  </div>
                </article>
              ))}
            </>
          )}
          <div className="line">
            <button disabled={!d.moves.length && !d.manual} onClick={() => patch(undo(d))}>
              {t('undo')}
            </button>
            {!ended && (
              <>
                <button onClick={() => patch({ round: d.round + 1 })}>{t('nextRound')}</button>
                <Button onClick={() => patch({ manual: true })}>{t('finish')}</Button>
              </>
            )}
          </div>
          <article>
            <h2>{t('ranking')}</h2>
            {ranks.map((p) => (
              <p key={p.id}>
                {ranks.findIndex((r) => r.score === p.score) + 1}. {names.get(p.id)} · {p.score}
              </p>
            ))}
          </article>
          <History
            items={[...d.moves]
              .reverse()
              .map(
                (m) =>
                  t('round') +
                  ' ' +
                  m.round +
                  ' · ' +
                  names.get(m.id) +
                  ' ' +
                  (m.points > 0 ? '+' : '') +
                  m.points,
              )}
          />
          <div className="line">
            <button onClick={() => restart(true)}>{t('restart')}</button>
            <button onClick={() => restart(false)}>{t('setup')}</button>
          </div>
        </>
      )}
    </Frame>
  )
}
