import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Frame, Field, Feedback, History } from './Ui'
import { toolStore } from './store'
import { integer, roll } from './rules'
import { signal, useDraw } from './feedback'
const facesList = [4, 6, 8, 10, 12, 20, 100]
const faces = z.int().refine((n) => facesList.includes(n))
const schema = z.object({
  faces,
  count: z.string(),
  sound: z.boolean(),
  haptic: z.boolean(),
  history: z.array(z.object({ faces, values: z.array(z.int()), total: z.int() })),
})
const store = toolStore('dados', schema, { faces: 6, count: '1', sound: true, haptic: true, history: [] })
type Motion = typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> }
export default function Dice() {
  const { t } = useTranslation('kit'),
    state = store.useTool(),
    { data: d, patch } = state
  const { busy, draw } = useDraw()
  const [shake, setShake] = useState(false),
    [failed, setFailed] = useState(false)
  const count = integer(d.count, 1, 100)
  const lastMotion = useRef(-Infinity)
  const latest = d.history[0]
  function launch() {
    if (!count) return
    draw(() => {
      const result = roll(d.faces, count)
      void patch({ history: [result, ...d.history].slice(0, 50) })
      signal(d.sound, d.haptic)
    })
  }
  useEffect(() => {
    if (!shake) return
    function motion(e: DeviceMotionEvent) {
      const a = e.acceleration ?? e.accelerationIncludingGravity
      if (document.hidden || !a || Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) <= 24) return
      // Require a quiet interval between shakes, even with reduced motion.
      const previous = lastMotion.current
      lastMotion.current = e.timeStamp
      if (e.timeStamp - previous > 850) launch()
    }
    window.addEventListener('devicemotion', motion)
    return () => window.removeEventListener('devicemotion', motion)
  })
  async function toggle() {
    if (shake) {
      setShake(false)
      return
    }
    try {
      const api = window.DeviceMotionEvent as Motion
      if (!api || (api.requestPermission && (await api.requestPermission()) !== 'granted')) throw Error()
      setShake(true)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }
  return (
    <Frame state={state}>
      <fieldset className="line" disabled={busy}>
        <label>
          {t('faces')}
          <select value={d.faces} onChange={(e) => patch({ faces: +e.target.value })}>
            {facesList.map((n) => (
              <option key={n} value={n}>
                D{n}
              </option>
            ))}
          </select>
        </label>
        <Field numeric label={t('count')} value={d.count} onChange={(count) => patch({ count })} />
      </fieldset>
      {!count && <p role="alert">{t('countError')}</p>}
      <div className="result">
        {latest ? (
          latest.values.map((n, i) => (
            <span key={i} className={'die' + (busy ? ' rolling' : '')}>
              {n}
            </span>
          ))
        ) : (
          <span className="die">D{d.faces}</span>
        )}
      </div>
      {latest && (
        <output>
          {t('total')} {latest.total}
        </output>
      )}
      <Button size="lg" disabled={busy || !count} onClick={launch}>
        {t('roll')}
      </Button>
      <details>
        <summary>{t('options')}</summary>
        <Feedback data={d} patch={patch} />
        <button aria-pressed={shake} onClick={toggle}>
          {t('shake')}
        </button>
        {failed && <p role="alert">{t('sensor')}</p>}
      </details>
      <History
        items={d.history.map(
          (r) => r.values.length + ' × D' + r.faces + ' · ' + r.values.join(' + ') + ' = ' + r.total,
        )}
      />
    </Frame>
  )
}
