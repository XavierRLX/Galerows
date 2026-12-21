import { createHash } from 'node:crypto'
import { expect, it, vi } from 'vitest'
import { audioRange, cleanOld, packageFor, prepare, resource, startWorker, verify } from './offline-worker.mjs'

const scope = 'https://example.org/Galerows/'
const files = ['index.html', 'site.webmanifest', 'assets/lazy.js', 'assets/style.css', 'assets/song.mp3']
  .map(path => ({ path, bytes: path.length, hash: createHash('sha256').update(path).digest('hex') }))
const inventory = { base: '/Galerows/', version: 'a'.repeat(64), files }
const pkg = packageFor(scope, inventory)
const load = async (_, file) => new Response(file.path, {
  headers: { 'Content-Type': { js: 'text/javascript', css: 'text/css', html: 'text/html' }[file.path.split('.').pop()] || 'text/plain' },
})

function storage() {
  const caches = new Map()
  return {
    keys: async () => [...caches.keys()],
    delete: async key => caches.delete(key),
    async open(key) {
      if (!caches.has(key)) {
        const data = new Map()
        caches.set(key, {
          put: async (url, response) => data.set(url, response),
          match: async url => data.get(url)?.clone(),
          delete: async url => data.delete(url),
        })
      }
      return caches.get(key)
    },
  }
}

it.each(['../index.html', '/index.html', 'https://other.org/', 'assets/a.js?q', 'assets/a.js#invite',
  'assets/%2e%2e/x.js', 'assets/../x.js', 'sw.js', 'api/user', 'index.html'])('rejects %s', path => {
  expect(() => packageFor(scope, { ...inventory, files: [...files, { ...files[0], path }] })).toThrow()
})

it('requires the matching scope, version, digests and bootstrap', () => {
  for (const changes of [{ base: '/' }, { version: 'next' }, { files: files.slice(1) },
    { files: [{ ...files[0], hash: '' }, ...files.slice(1)] }]) {
    expect(() => packageFor(scope, { ...inventory, ...changes })).toThrow()
  }
})

it('only handles allowlisted same-origin GETs and the exact navigation root', () => {
  const nav = { method: 'GET', mode: 'navigate', headers: new Headers(), url: scope + '#/jogar' }
  expect(resource(pkg, nav)).toBe(pkg.index)
  expect(resource(pkg, new Request(pkg.index))).toBe(pkg.index)
  for (const url of [scope + 'api', scope + 'elsewhere/', 'https://example.org/', 'https://other.org/Galerows/index.html']) {
    expect(resource(pkg, { ...nav, url })).toBeUndefined()
  }
  expect(resource(pkg, new Request(pkg.index, { headers: { Authorization: 'test' } }))).toBeUndefined()
  expect(resource(pkg, new Request(pkg.index, { method: 'POST' }))).toBeUndefined()
})

it.each(['network', 'integrity', 'quota'])('discards partial releases on %s and permits retry', async kind => {
  const db = storage()
  const cache = await db.open(pkg.name)
  if (kind === 'quota') vi.spyOn(cache, 'put').mockRejectedValueOnce(new DOMException('', 'QuotaExceededError'))
  await expect(prepare(db, pkg, vi.fn(), async (url, file) => {
    if (!url.endsWith('lazy.js')) return load(url, file)
    if (kind === 'network') throw Error('offline')
    return new Response('x'.repeat(file.bytes), { headers: { 'Content-Type': 'text/javascript' } })
  })).rejects.toThrow()
  expect(await db.keys()).toEqual([])
  const notify = vi.fn()
  await prepare(db, pkg, notify, load)
  expect(notify).toHaveBeenLastCalledWith('checking', files.length)
  expect(await verify(await db.open(pkg.name), pkg)).toBe(true)
})

it('detects evicted files, corrupt bytes, missing markers and full eviction', async () => {
  const db = storage()
  await prepare(db, pkg, vi.fn(), load)
  const cache = await db.open(pkg.name)
  await cache.delete(pkg.index)
  expect(await verify(cache, pkg)).toBe(false)
  const repair = vi.fn(load)
  await prepare(db, pkg, vi.fn(), repair)
  expect(repair).toHaveBeenCalledTimes(1)
  await cache.put(pkg.index, new Response('index.htmX', { headers: { 'Content-Type': 'text/html' } }))
  expect(await verify(cache, pkg)).toBe(false)
  await prepare(db, pkg, vi.fn(), load)
  await cache.delete(pkg.marker)
  expect(await verify(cache, pkg)).toBe(false)
  await db.delete(pkg.name)
  expect(await verify(await db.open(pkg.name), pkg)).toBe(false)
})

it('retains the old release until verified activation and isolates neighboring bases', async () => {
  const db = storage()
  const next = packageFor(scope, { ...inventory, version: 'b'.repeat(64) })
  const root = packageFor('https://example.org/', { ...inventory, base: '/' })
  await prepare(db, pkg, vi.fn(), load)
  await db.open(root.name)
  await db.open('other')
  await cleanOld(db, next)
  expect(await db.keys()).toContain(pkg.name)
  await prepare(db, next, vi.fn(), load)
  expect(await verify(await db.open(pkg.name), pkg)).toBe(true)
  await cleanOld(db, next)
  expect(await db.keys()).toEqual([root.name, 'other', next.name])
})

it('serves audio ranges and rejects impossible bounds', async () => {
  const response = await audioRange(new Response('abcd'), 'bytes=1-2')
  expect(response.status).toBe(206)
  expect(await response.text()).toBe('bc')
  expect(await (await audioRange(new Response('abcd'), 'bytes=-2')).text()).toBe('cd')
  expect((await audioRange(new Response('abcd'), 'bytes=5-')).status).toBe(416)
})

it.each(['/', '/Galerows/'])('accepts queries for window messages on %s', async base => {
  const root = 'https://example.org' + base
  const db = storage()
  const listeners = {}
  const client = { type: 'window', url: root + '?utm_source=share#/jogar', postMessage: vi.fn() }
  const other = { ...client, url: root + 'other/?utm_source=share', postMessage: vi.fn() }
  const build = { ...inventory, base }
  const release = packageFor(root, build)
  startWorker({
    registration: { scope: root }, caches: db,
    clients: { matchAll: async () => [client, other] },
    addEventListener: (type, handler) => { listeners[type] = handler },
  }, build)
  async function message(source, action, state) {
    const port = { postMessage: vi.fn() }
    const waitUntil = vi.fn()
    listeners.message({ source, data: { type: 'galerows:offline', action }, ports: [port], waitUntil })
    if (!state) return expect(waitUntil).not.toHaveBeenCalled()
    expect(waitUntil).toHaveBeenCalledOnce()
    await waitUntil.mock.calls[0][0]
    expect(port.postMessage).toHaveBeenCalledWith({ state, version: build.version })
  }
  for (const url of [other.url, root + 'privacy.html?q', root + 'assets/lazy.js?q',
    root.replace('example.org', 'example.org.invalid'), root.replace('https://', 'https://user@')]) {
    await message({ ...client, url }, 'repair')
  }
  await message({ ...client, type: 'worker', url: root }, 'check')
  await message(client, 'unknown')
  await message(client, 'check', 'missing')
  const fetchFile = vi.fn(url => load(url, release.entries.get(url)))
  vi.stubGlobal('fetch', fetchFile)
  try {
    await message(client, 'repair', 'ready')
    await message({ ...client, url: release.index + '?utm_source=share#/jogar' }, 'check', 'ready')
    expect(client.postMessage).toHaveBeenCalled()
    expect(other.postMessage).not.toHaveBeenCalled()
    expect(fetchFile.mock.calls.map(([url]) => url).sort()).toEqual([...release.entries.keys()].sort())
  } finally { vi.unstubAllGlobals() }
})

it.each(['/', '/Galerows/'])('maps only exact document navigations with a query on %s', base => {
  const root = 'https://example.org' + base
  const release = packageFor(root, { ...inventory, base })
  const nav = { method: 'GET', mode: 'navigate', headers: new Headers() }
  for (const path of ['', 'index.html']) {
    const url = root + path + '?utm_source=share#/jogar'
    expect(resource(release, { ...nav, url })).toBe(release.index)
    expect(resource(release, { ...nav, url, method: 'POST' })).toBeUndefined()
    expect(resource(release, { ...nav, url, headers: new Headers({ Authorization: 'fixture' }) })).toBeUndefined()
    expect(resource(release, new Request(url))).toBeUndefined()
  }
  for (const path of ['assets/lazy.js', 'site.webmanifest', 'privacy.html', 'api', 'sibling/', 'other/index.html']) {
    expect(resource(release, { ...nav, url: root + path + '?q' })).toBeUndefined()
  }
  for (const url of [root.replace('example.org', 'foreign.example'), root.replace('://', '://user@')]) {
    expect(resource(release, { ...nav, url: url + '?q' })).toBeUndefined()
  }
})
