import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { AppLifecycle } from '../../lib/capacitor/app'
import { toolStore } from './store'
import { Frame, Field, Check } from './Ui'
import { uid } from './rules'
const note = z.object({
  id: z.string(),
  player: z.string(),
  body: z.string(),
  list: z.boolean(),
  checked: z.array(z.int()),
})
const store = toolStore('notas', z.object({ notes: z.array(note) }), { notes: [] })
export default function Notes() {
  const state = store.useTool(),
    {
      data: { notes },
      patch,
    } = state,
    { t } = useTranslation('kit')
  const [visible, reveal] = useState('')
  useEffect(() => {
    const hide = () => reveal('')
    const listener = AppLifecycle.onAppStateChange((active) => {
      if (!active) hide()
    })
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', hide)
    window.addEventListener('blur', hide)
    return () => {
      void listener.then((remove) => remove())
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])
  function add(list: boolean) {
    const id = uid()
    void patch({ notes: [{ id, body: '', player: '', list, checked: [] }, ...notes] })
    reveal(id)
  }
  function update(id: string, change: Partial<z.infer<typeof note>>) {
    void patch({ notes: notes.map((n) => (n.id === id ? { ...n, ...change } : n)) })
  }
  return (
    <Frame state={state}>
      <p>{t('privacy')}</p>
      <div className="line">
        <Button onClick={() => add(false)}>{t('newNote')}</Button>
        <button onClick={() => add(true)}>{t('newList')}</button>
      </div>
      {notes.map((n, i) => (
        <article key={n.id}>
          <div className="line">
            <h2 style={{ flex: 1 }}>
              {t('note')} {notes.length - i}
            </h2>
            <button onClick={() => reveal(visible === n.id ? '' : n.id)}>
              {t(visible === n.id ? 'hide' : 'reveal')}
            </button>
          </div>
          {visible === n.id && (
            <>
              <Field label={t('player')} value={n.player} onChange={(player) => update(n.id, { player })} />
              <label>
                {t(n.list ? 'bulk' : 'answer')}
                <textarea
                  autoComplete="off"
                  spellCheck={false}
                  value={n.body}
                  onChange={(e) => update(n.id, { body: e.target.value, checked: [] })}
                />
              </label>
              {n.list &&
                n.body
                  .split('\n')
                  .map(
                    (line, index) =>
                      line.trim() && (
                        <Check
                          key={index}
                          label={line}
                          value={n.checked.includes(index)}
                          set={(v) =>
                            update(n.id, {
                              checked: v ? [...n.checked, index] : n.checked.filter((j) => j !== index),
                            })
                          }
                        />
                      ),
                  )}
              <div className="line">
                <Button onClick={() => reveal('')}>{t('pass')}</Button>
                <button
                  onClick={() => {
                    if (confirm(t('deleteConfirm'))) {
                      void patch({ notes: notes.filter((p) => p.id !== n.id) })
                      reveal('')
                    }
                  }}
                >
                  {t('delete')}
                </button>
              </div>
            </>
          )}
        </article>
      ))}
    </Frame>
  )
}
