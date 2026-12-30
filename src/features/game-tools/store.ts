import { create } from 'zustand'
import { useEffect } from 'react'
import { z } from 'zod'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { STORAGE_KEYS } from '../../lib/storage/storage.keys'
import { boardRecord } from './boardDb'

export function toolStore<T extends object>(id: string, schema: z.ZodType<T>, initial: T) {
  const key = STORAGE_KEYS.toolPrefix + id
  const board = id === 'lousa'
  const envelope = z.object({ version: z.literal(1), data: schema })
  const useValue = create<{ data: T; ready: boolean; error: boolean }>(() => ({
    data: initial,
    ready: false,
    error: false,
  }))
  let loading: Promise<void> | undefined
  let writes = Promise.resolve()
  async function load() {
    try {
      const raw = board ? await boardRecord() : await LocalPreferences.getJson(key)
      if (raw != null) useValue.setState({ data: envelope.parse(raw).data })
      else if (!board && (await LocalPreferences.keys()).includes(key)) throw Error()
    } catch {
      useValue.setState({ error: true })
    } finally {
      useValue.setState({ ready: true })
    }
  }
  function save(data: T, remove = false) {
    useValue.setState({ data })
    const payload = { version: 1, data }
    writes = writes
      .then(async () => {
        if (board) await boardRecord(remove ? null : payload)
        else if (remove) await LocalPreferences.remove(key)
        else await LocalPreferences.setJson(key, payload)
        useValue.setState({ error: false })
      })
      .catch(() => useValue.setState({ error: true }))
    return writes
  }
  function patch(change: Partial<T>) {
    return save({ ...useValue.getState().data, ...change })
  }
  function useTool() {
    const state = useValue()
    useEffect(() => {
      loading ??= load()
    }, [])
    return { ...state, patch, reset: () => save(initial, true) }
  }
  return { useTool, get: () => useValue.getState().data }
}
