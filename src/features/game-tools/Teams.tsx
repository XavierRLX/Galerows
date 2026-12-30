import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { Entries } from './Entries'
import { Frame, Check, Field } from './Ui'
import { toolStore } from './store'
import { entry, team, distribute, move, label, type Team } from './participants'
import { integer } from './rules'
const schema = z
  .object({
    list: z.array(entry),
    teams: z.array(team),
    limit: z.boolean(),
    count: z.string(),
    captains: z.boolean(),
    draft: z.string(),
  })
  .refine((s) => {
    const ids = s.teams.flatMap((g) => g.members)
    return (
      !s.teams.length ||
      (ids.length === s.list.length &&
        new Set(ids).size === ids.length &&
        s.list.every((e) => ids.includes(e.id)) &&
        s.teams.every((g) => g.members.length && (!g.captain || g.members.includes(g.captain))))
    )
  })
const store = toolStore('times', schema, {
  list: [],
  teams: [],
  limit: false,
  count: '2',
  captains: false,
  draft: '',
})
export default function Teams() {
  const state = store.useTool(),
    { data: d, patch } = state,
    { t } = useTranslation('kit')
  const n = integer(d.count),
    count = n ? (d.limit ? Math.ceil(d.list.length / n) : n) : 0
  const valid = count >= 2 && count <= d.list.length && d.list.every((e) => e.name.trim())
  function update(id: string, change: Partial<Team>) {
    void patch({ teams: d.teams.map((g) => (g.id === id ? { ...g, ...change } : g)) })
  }
  return (
    <Frame state={state}>
      <details open={!d.teams.length}>
        <summary>
          {t('setup')} · {d.list.length}
        </summary>
        <Entries
          draft={d.draft}
          edit={(draft) => patch({ draft })}
          list={d.list}
          set={(list) => patch({ list, teams: [] })}
        />
        <div className="line">
          <button aria-pressed={!d.limit} onClick={() => patch({ limit: false })}>
            {t('teamCount')}
          </button>
          <button aria-pressed={d.limit} onClick={() => patch({ limit: true })}>
            {t('capacity')}
          </button>
        </div>
        <Field
          numeric
          label={t(d.limit ? 'capacity' : 'teamCount')}
          value={d.count}
          onChange={(count) => patch({ count })}
        />
        <Check label={t('captains')} value={d.captains} set={(captains) => patch({ captains })} />
        {!valid && <p>{t('teamError')}</p>}
      </details>
      <Button
        disabled={!valid}
        onClick={() => {
          document.querySelector('.kit')?.scrollIntoView?.()
          void patch({
            teams: distribute(
              d.list,
              count,
              d.captains,
              Array.from({ length: count }, (_, i) => t('team') + ' ' + (i + 1)),
              d.teams,
            ),
          })
        }}
      >
        {t(d.teams.length ? 'again' : 'draw')}
      </Button>
      {d.teams.map((g, i) => (
        <article key={g.id} style={{ borderLeft: '5px solid ' + g.color }}>
          <div className="line">
            <input
              type="color"
              aria-label={t('color') + ' ' + (i + 1)}
              value={g.color}
              onChange={(e) => update(g.id, { color: e.target.value })}
            />
            <input
              aria-label={t('team') + ' ' + (i + 1)}
              value={g.name}
              onChange={(e) => update(g.id, { name: e.target.value })}
            />
            <strong>{g.members.length}</strong>
          </div>
          {g.members.map((id) => {
            const name = label(d.list.find((p) => p.id === id)!, d.list)
            return (
              <div className="line" key={id}>
                <span style={{ flex: 1 }}>
                  {name}
                  {g.captain === id && ' · ' + t('captain')}
                </span>
                <select
                  style={{ width: '45%' }}
                  aria-label={t('move') + ' ' + name}
                  disabled={g.members.length === 1}
                  value={g.id}
                  onChange={(e) => patch({ teams: move(d.teams, id, e.target.value) })}
                >
                  {d.teams.map((other, j) => (
                    <option key={other.id} value={other.id}>
                      {other.name || t('team') + ' ' + (j + 1)}
                    </option>
                  ))}
                </select>
              </div>
            )
          })}
        </article>
      ))}
    </Frame>
  )
}
