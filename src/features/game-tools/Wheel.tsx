import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { Entries } from './Entries'
import { Frame, Field, History, Check } from './Ui'
import { toolStore } from './store'
import { entry, angle, label, type Entry } from './participants'
import { randomIndex, uid } from './rules'
import { useDraw } from './feedback'
const list = z.array(entry)
const schema = z.object({
  list,
  draft: z.string(),
  name: z.string(),
  id: z.string(),
  saved: z.array(z.object({ id: z.string(), name: z.string(), list })),
  exclude: z.boolean(),
  out: z.array(z.string()),
  history: z.array(z.string()),
  spin: z.object({ id: z.string(), items: list, index: z.int(), winner: z.string() }).nullable(),
})
const cycle = { out: [], spin: null }
const blank = { id: '', name: '', list: [], draft: '', ...cycle }
const store = toolStore('roleta', schema, { ...blank, saved: [], exclude: false, history: [] })
function Disc({ items, index, busy }: { items: Entry[]; index: number; busy: boolean }) {
  const step = 360 / items.length
  return (
    <div className="kit-disc">
      <div
        className={busy ? 'spinning' : ''}
        style={{
          background:
            'conic-gradient(' +
            items.map((e, i) => e.color + ' ' + i * step + 'deg ' + (i + 1) * step + 'deg').join(',') +
            ')',
          transform: 'rotate(' + angle(index, items.length) + 'deg)',
        }}
      >
        {items.map(
          (e, i) =>
            (items.length <= 24 || i === index) && (
              <b key={e.id} style={{ transform: 'rotate(' + (i + 0.5) * step + 'deg)' }}>
                {i + 1}
              </b>
            ),
        )}
      </div>
    </div>
  )
}
export default function Wheel() {
  const state = store.useTool(),
    { data: d, patch } = state,
    { t } = useTranslation('kit'),
    { busy, draw } = useDraw()
  const available = d.list.filter((e) => !d.out.includes(e.id))
  const valid = d.list.length >= 2 && d.list.every((e) => e.name.trim())
  const items = d.spin?.items ?? available
  function spin() {
    draw(() => {
      const index = randomIndex(available.length),
        item = available[index],
        winner = label(item, d.list)
      void patch({
        spin: { id: uid(), items: available, index, winner },
        out: d.exclude ? [...d.out, item.id] : [],
        history: [winner, ...d.history].slice(0, 50),
      })
    }, 1600)
  }
  function save() {
    const item = { id: d.id || uid(), name: d.name.trim(), list: d.list }
    void patch({ id: item.id, saved: [item, ...d.saved.filter((s) => s.id !== item.id)] })
  }
  return (
    <Frame state={state}>
      {valid && items.length >= 2 && (
        <>
          <Disc key={d.spin?.id ?? 'idle'} items={items} index={d.spin?.index ?? 0} busy={busy} />
          <div className="line kit-legend">
            {items.map((e, i) => (
              <span key={e.id} style={{ borderBottom: '4px solid ' + e.color }}>
                {i + 1}. {label(e, d.list)}
              </span>
            ))}
          </div>
        </>
      )}
      {d.spin && <output>{d.spin.winner}</output>}
      {available.length === 1 && valid && (
        <p role="status">
          {t('last')} {label(available[0], d.list)}
        </p>
      )}
      {valid && (
        <Button size="lg" disabled={busy || available.length < 2} onClick={spin}>
          {t('spin')}
        </Button>
      )}
      <fieldset disabled={busy} className="panel">
        <Check label={t('exclude')} value={d.exclude} set={(exclude) => patch({ exclude, ...cycle })} />
        {d.out.length > 0 && <button onClick={() => patch(cycle)}>{t('cycle')}</button>}
        {!valid && <p>{t('wheelError')}</p>}
        <details open={!d.spin}>
          <summary>
            {t('options')} · {d.list.length}
          </summary>
          <Entries
            colors
            list={d.list}
            draft={d.draft}
            edit={(draft) => patch({ draft })}
            set={(list) => patch({ list, ...cycle })}
          />
          <Field label={t('wheelName')} value={d.name} onChange={(name) => patch({ name })} />
          <div className="line">
            <Button disabled={!valid || !d.name.trim()} onClick={save}>
              {t('save')}
            </Button>
            <button onClick={() => patch(blank)}>{t('newWheel')}</button>
          </div>
          {d.saved.map((item) => (
            <div className="line" key={item.id}>
              <button onClick={() => patch({ ...blank, ...item })}>
                {t('load')} · {item.name}
              </button>
              <button
                onClick={() => {
                  if (confirm(t('deleteConfirm')))
                    void patch({
                      saved: d.saved.filter((s) => s.id !== item.id),
                      id: d.id === item.id ? '' : d.id,
                    })
                }}
              >
                {t('delete')}
              </button>
            </div>
          ))}
        </details>
      </fieldset>
      <History items={d.history} />
    </Frame>
  )
}
