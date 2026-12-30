import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayersStore } from '../players/players.store'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'
import { isPlayerGroup } from '../players/players.model'
import type { PlayerGroup } from '../players/players.types'
import { entries, label, type Entry } from './participants'
import { Button } from '../../components/ui/Button'
import { Check } from './Ui'
export function Entries({
  list,
  set,
  colors = false,
  draft,
  edit,
}: {
  list: Entry[]
  set: (list: Entry[]) => void
  colors?: boolean
  draft: string
  edit: (v: string) => void
}) {
  const { t } = useTranslation('kit')
  const [group, setGroup] = useState<PlayerGroup | null>(null)
  const [open, show] = useState(false),
    [selected, select] = useState<string[]>([])
  const [failed, fail] = useState(false)
  const available = group?.players.filter((p) => !list.some((e) => e.source === p.id)) ?? []
  async function load() {
    if (open) {
      show(false)
      return
    }
    try {
      const state = usePlayersStore.getState()
      const copy = state.hydrated ? state.group : await LocalPreferences.getJson(STORAGE_KEYS.playerGroup)
      setGroup(isPlayerGroup(copy) ? copy : null)
      show(true)
      fail(false)
    } catch {
      fail(true)
    }
  }
  function update(id: string, change: Partial<Entry>) {
    set(list.map((p) => (p.id === id ? { ...p, ...change } : p)))
  }
  return (
    <article>
      <label>
        {t('bulk')}
        <textarea value={draft} onChange={(e) => edit(e.target.value)} />
      </label>
      <div className="line">
        <Button
          disabled={!draft.trim()}
          onClick={() => {
            set([...list, ...entries(draft.split('\n'), list.length)])
            edit('')
          }}
        >
          {t('add')}
        </Button>
        <button onClick={load} aria-expanded={open}>
          {t('import')}
        </button>
      </div>
      {failed && <p role="alert">{t('storage')}</p>}
      {open && (
        <div>
          {available.length ? (
            <>
              {available.map((p, i) => (
                <Check
                  key={p.id}
                  value={selected.includes(p.id)}
                  label={p.name + ' · ' + (i + 1)}
                  set={(yes) => select(yes ? [...selected, p.id] : selected.filter((id) => id !== p.id))}
                />
              ))}
              <div className="line">
                <button onClick={() => select(available.map((p) => p.id))}>{t('all')}</button>
                <Button
                  disabled={!selected.length}
                  onClick={() => {
                    set([
                      ...list,
                      ...available
                        .filter((p) => selected.includes(p.id))
                        .map((p, i) => ({ ...entries([p.name], i + list.length)[0], source: p.id })),
                    ])
                    select([])
                    show(false)
                  }}
                >
                  {t('add')} ({selected.length})
                </Button>
              </div>
            </>
          ) : (
            t('empty')
          )}
        </div>
      )}
      {list.some((p) => label(p, list) !== p.name) && <p role="status">{t('duplicates')}</p>}
      {list.map((p, i) => (
        <div key={p.id} className="line">
          {colors && (
            <input
              type="color"
              aria-label={t('color') + ' ' + (i + 1)}
              value={p.color}
              onChange={(e) => update(p.id, { color: e.target.value })}
            />
          )}
          <input
            aria-label={t('name') + ' ' + (i + 1)}
            value={p.name}
            onChange={(e) => update(p.id, { name: e.target.value })}
          />
          <button
            aria-label={t('remove') + ' ' + label(p, list)}
            onClick={() => set(list.filter((e) => e.id !== p.id))}
          >
            ×
          </button>
        </div>
      ))}
    </article>
  )
}
