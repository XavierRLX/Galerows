import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Frame, Field, History, Check } from './Ui'
import { toolStore } from './store'
import { integer, nextNumber } from './rules'
const schema = z.object({
  letters: z.boolean(),
  min: z.string(),
  max: z.string(),
  unique: z.boolean(),
  used: z.array(z.int()),
  history: z.array(z.string()),
  last: z.string(),
})
const cycle = { used: [], last: '' }
const store = toolStore('letras-numeros', schema, {
  letters: true,
  min: '1',
  max: '100',
  unique: false,
  ...cycle,
  history: [],
})
export default function Letters() {
  const { t } = useTranslation('kit'),
    state = store.useTool(),
    { data: d, patch } = state
  const low = d.letters ? 0 : integer(d.min, -999999),
    high = d.letters ? 25 : integer(d.max, -999999)
  const valid = low !== null && high !== null && low <= high
  const done = valid && d.used.length >= high - low + 1
  function draw() {
    if (!valid) return
    const n = nextNumber(low, high, d.used)
    if (n === null) return
    const last = d.letters ? String.fromCharCode(n + 65) : String(n)
    const entry = d.letters ? last : last + '  [' + low + ' … ' + high + ']'
    void patch({ last, used: d.unique ? [...d.used, n] : [], history: [entry, ...d.history].slice(0, 100) })
  }
  return (
    <Frame state={state}>
      <div className="line">
        {[true, false].map((letters) => (
          <button
            key={String(letters)}
            aria-pressed={d.letters === letters}
            disabled={d.letters === letters}
            onClick={() => patch({ letters, ...cycle })}
          >
            {t(letters ? 'letters' : 'numbers')}
          </button>
        ))}
      </div>
      {!d.letters && (
        <div className="line">
          <Field numeric label={t('min')} value={d.min} onChange={(min) => patch({ min, ...cycle })} />
          <Field numeric label={t('max')} value={d.max} onChange={(max) => patch({ max, ...cycle })} />
        </div>
      )}
      <Check label={t('unique')} value={d.unique} set={(unique) => patch({ unique, ...cycle })} />
      <output>{d.last || '?'}</output>
      {!valid ? <p role="alert">{t('rangeError')}</p> : done && <p role="status">{t('done')}</p>}
      <Button size="lg" disabled={!valid || done} onClick={draw}>
        {t('draw')}
      </Button>
      <button onClick={() => patch(cycle)}>{t('cycle')}</button>
      <History items={d.history} />
    </Frame>
  )
}
