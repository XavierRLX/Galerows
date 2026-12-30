import { it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { z } from 'zod'
import { LocalPreferences } from '../../lib/capacitor/preferences'
import { toolStore } from './store'
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
const create = () => toolStore('test', z.object({ name: z.string() }), { name: '' })
it('isolates malformed versions, writes in order, reloads and removes', async () => {
  const get = vi
    .spyOn(LocalPreferences, 'getJson')
    .mockResolvedValueOnce({ version: 2, data: { name: 'old' } })
  const first = renderHook(create().useTool)
  await waitFor(() => expect(first.result.current.error).toBe(true))
  await act(async () => {
    void first.result.current.patch({ name: 'A' })
    await first.result.current.patch({ name: 'AB' })
  })
  expect(first.result.current.error).toBe(false)
  const next = renderHook(create().useTool)
  await waitFor(() => expect(next.result.current.data.name).toBe('AB'))
  expect(get).toHaveBeenCalledWith('galerows.tools.test')
  await act(async () => {
    await next.result.current.reset()
  })
  expect(await LocalPreferences.getJson('galerows.tools.test')).toBeNull()
})
it('keeps the working copy after unavailable storage', async () => {
  vi.spyOn(LocalPreferences, 'getJson').mockRejectedValue(Error())
  vi.spyOn(LocalPreferences, 'setJson').mockRejectedValue(Error())
  const store = create()
  const first = renderHook(store.useTool)
  await waitFor(() => expect(first.result.current.ready).toBe(true))
  await act(async () => {
    await first.result.current.patch({ name: 'B' })
  })
  first.unmount()
  const second = renderHook(store.useTool)
  expect(second.result.current.data.name).toBe('B')
  expect(second.result.current.error).toBe(true)
})
