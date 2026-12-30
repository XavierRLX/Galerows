import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { AppLifecycle } from '../../lib/capacitor/app'
import { Frame, Field, Feedback } from './Ui'
import { reading, format, stopped } from './time.model'
import { integer } from './rules'
import { unlock } from './feedback'
import { timerStore as store } from './timerStore'
export default function Time() {
  const { t } = useTranslation('kit'),
    state = store.useTool(),
    { data: d, patch } = state
  const [now, setNow] = useState(Date.now)
  const running = d.start !== null
  const valid = !d.down || integer(d.seconds)
  const { seconds, ended } = reading(d, now)
  useEffect(() => {
    if (!running) return
    function tick() {
      if (document.hidden) return
      setNow(Date.now())
    }
    tick()
    const timer = window.setInterval(tick, 150)
    const listener = AppLifecycle.onAppStateChange((active) => {
      if (active) tick()
    })
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
      void listener.then((remove) => remove())
    }
  }, [running])
  function toggle() {
    const time = Date.now()
    setNow(time)
    if (d.sound) unlock()
    if (running) {
      const result = reading(d, time)
      if (!result.ended) void patch({ start: null, elapsed: result.elapsed })
    } else void patch({ start: time })
  }
  return (
    <Frame state={state}>
      <div className="line">
        {[true, false].map((down) => (
          <button
            disabled={running || down === d.down}
            key={String(down)}
            aria-pressed={d.down === down}
            onClick={() => patch({ ...stopped, down })}
          >
            {t(down ? 'countdown' : 'stopwatch')}
          </button>
        ))}
      </div>
      {d.down && !running && (
        <>
          <div className="line">
            {[15, 30, 60, 120].map((s) => (
              <button key={s} onClick={() => patch({ ...stopped, seconds: String(s) })}>
                {s}s
              </button>
            ))}
          </div>
          <Field
            numeric
            label={t('seconds')}
            value={d.seconds}
            onChange={(seconds) => patch({ ...stopped, seconds })}
          />
        </>
      )}
      {!valid && <p role="alert">{t('positive')}</p>}
      <div className="result">
        <output
          role="timer"
          aria-live="off"
          style={{ color: d.down && seconds <= 5 ? '#ffad75' : undefined }}
        >
          {valid ? format(seconds) : '—'}
        </output>
      </div>
      <p role="status">{ended ? t('expired') : running && d.down && seconds <= 5 ? t('finalSeconds') : ''}</p>
      {!ended && (
        <Button size="lg" disabled={!valid} onClick={toggle}>
          {t(running ? 'pause' : d.elapsed ? 'resume' : 'start')}
        </Button>
      )}
      <button onClick={() => patch(stopped)}>{t('reset')}</button>
      <details>
        <summary>{t('options')}</summary>
        <Feedback data={d} patch={patch} />
      </details>
    </Frame>
  )
}
