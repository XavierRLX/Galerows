// Standalone module. Vite appends a call to startWorker with this build's
// inventory. The script, not an untrusted network response, pins all digests.
export async function sha256(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
}

export function packageFor(scope, inventory) {
  const { base, version, files } = inventory
  const url = new URL(scope)
  if (url.pathname !== base || !base.endsWith('/') || url.search || url.hash ||
      !/^[a-f0-9]{64}$/.test(version) || !Array.isArray(files)) throw Error('scope')
  const entries = new Map()
  for (const file of files) {
    const { path, bytes, hash } = file
    if (!/^(?:index\.html|privacy\.html|site\.webmanifest|[\w-]+\.(?:svg|png|webp)|assets\/(?:[\w-]+\/)*[\w.-]+\.(?:css|js|svg|png|webp|jpg|ttf|mp3|txt))$/.test(path) ||
        !Number.isSafeInteger(bytes) || bytes <= 0 || !/^[a-f0-9]{64}$/.test(hash)) throw Error('entry')
    const href = new URL(path, scope).href
    if (!href.startsWith(scope) || entries.has(href)) throw Error('path')
    entries.set(href, file)
  }
  const index = scope + 'index.html'
  if (!entries.has(index) || !entries.has(scope + 'site.webmanifest') ||
      !files.some(f => f.path.endsWith('.js')) || !files.some(f => f.path.endsWith('.css'))) throw Error('incomplete')
  // CacheStorage is origin-specific. The encoded base isolates sibling projects.
  const prefix = 'galerows-offline-v1:' + encodeURIComponent(base) + ':'
  return { scope, index, version, entries, prefix, name: prefix + version,
    marker: scope + 'offline-inventory.json', manifest: JSON.stringify(inventory) }
}

export function resource(pkg, request) {
  if (request.method !== 'GET' || request.headers.has('authorization')) return
  const url = new URL(request.url)
  url.hash = ''
  if (url.username || url.password) return
  // Only the two app documents have a query-independent representation.
  if (request.mode === 'navigate') {
    const document = new URL(url)
    document.search = ''
    if (document.href === pkg.scope || document.href === pkg.index) return pkg.index
  }
  if (!url.search && pkg.entries.has(url.href)) return url.href
}

export async function valid(response, file) {
  if (!response || response.status !== 200 || response.redirected || response.type === 'opaque') return false
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if ((file.path.endsWith('.js') && !/^(?:text|application)\/(?:java|ecma)script$/.test(mime)) ||
      (file.path.endsWith('.css') && mime !== 'text/css') ||
      (file.path.endsWith('.html') && mime !== 'text/html')) return false
  const bytes = await response.arrayBuffer()
  return bytes.byteLength === file.bytes && await sha256(bytes) === file.hash
}

export async function committed(cache, pkg) {
  return (await (await cache.match(pkg.marker))?.text()) === pkg.manifest
}

async function eachFile(pkg, action, progress) {
  const queue = pkg.entries.entries()
  let count = 0
  let failure
  async function run() {
    for (const [url, file] of queue) {
      if (failure) return
      try {
        await action(url, file)
        progress(++count)
      } catch (error) { failure = error; return }
    }
  }
  // Drain writes before discarding an invalid candidate, including quota errors.
  await Promise.all(Array.from({ length: 5 }, run))
  if (failure) throw failure
}

export async function verify(cache, pkg, progress = () => {}) {
  if (!await committed(cache, pkg)) return false
  let complete = true
  await eachFile(pkg, async (url, file) => {
    if (!await valid(await cache.match(url), file)) complete = false
  }, progress)
  return complete
}

async function download(url, file) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch(url, { cache: 'no-store', credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', signal: controller.signal })
    if (!await valid(response.clone(), file)) throw Error('integrity')
    return response
  } finally { clearTimeout(timeout) }
}

export async function prepare(storage, pkg, notify, load = download) {
  const cache = await storage.open(pkg.name)
  const previous = await committed(cache, pkg)
  try {
    await eachFile(pkg, async (url, file) => {
      // Reuse only verified files of this exact release, including on repair.
      if (await valid(await cache.match(url), file)) return
      const response = await load(url, file)
      await cache.put(url, response)
    }, count => notify('saving', count))
    await eachFile(pkg, async (url, file) => {
      if (!await valid(await cache.match(url), file)) throw Error('integrity')
    }, count => notify('checking', count))
    // Publish last. A failed or interrupted install never serves staged entries.
    if (!previous) await cache.put(pkg.marker, new Response(pkg.manifest))
    if (!await committed(await storage.open(pkg.name), pkg)) throw Error('evicted')
  } catch (error) {
    if (!previous) await storage.delete(pkg.name)
    throw error
  }
}

export async function cleanOld(storage, pkg) {
  if (!await verify(await storage.open(pkg.name), pkg)) return
  for (const key of await storage.keys()) {
    if (key.startsWith(pkg.prefix) && key !== pkg.name && /^[a-f0-9]{64}$/.test(key.slice(pkg.prefix.length))) {
      await storage.delete(key)
    }
  }
}

export async function audioRange(response, range) {
  const bytes = await response.arrayBuffer()
  const length = bytes.byteLength
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416 })
  const first = match[1] ? Number(match[1]) : Math.max(0, length - Number(match[2]))
  const last = match[1] && match[2] ? Math.min(Number(match[2]), length - 1) : length - 1
  if (first > last) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + length } })
  return new Response(bytes.slice(first, last + 1), { status: 206, headers: {
    'Accept-Ranges': 'bytes', 'Content-Type': 'audio/mpeg', 'Content-Length': String(last - first + 1),
    'Content-Range': 'bytes ' + first + '-' + last + '/' + length,
  } })
}

export function startWorker(sw, inventory) {
  const pkg = packageFor(sw.registration.scope, inventory)
  const total = pkg.entries.size
  const windows = () => sw.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const appWindow = client => {
    if (client.type !== 'window') return false
    const url = new URL(client.url)
    // Only identify the document here. No query is stored in the cache.
    url.search = ''
    url.hash = ''
    return url.href === pkg.scope || url.href === pkg.index
  }
  async function broadcast(state, count = 0) {
    const data = { type: 'galerows:offline', version: pkg.version, state, count, total }
    for (const client of await windows()) if (appWindow(client)) client.postMessage(data)
  }
  const failure = error => broadcast(error?.name === 'QuotaExceededError' ? 'quota' : 'failed')
  let preparing
  function save() {
    if (!preparing) {
      preparing = prepare(sw.caches, pkg, (state, count) => {
        if (count % 8 === 0 || count === total) void broadcast(state, count)
      }).finally(() => { preparing = undefined })
    }
    return preparing
  }
  sw.addEventListener('install', event => {
    // An update must finish its own package before it may enter waiting.
    // Never skip waiting: in-flight games retain their controller and chunks.
    event.waitUntil(save().catch(async error => { await failure(error); throw error }))
  })
  sw.addEventListener('activate', event => {
    event.waitUntil(cleanOld(sw.caches, pkg))
  })
  sw.addEventListener('message', event => {
    const { data, source } = event
    if (!source || !appWindow(source) || data?.type !== 'galerows:offline' ||
        !['check', 'repair'].includes(data.action) || !event.ports[0]) return
    const reply = state => event.ports[0].postMessage({ state, version: pkg.version })
    event.waitUntil((async () => {
      if (data.action === 'repair') await save()
      const cache = await sw.caches.open(pkg.name)
      if (!await verify(cache, pkg)) return reply('missing')
      // Only adopt the requesting, otherwise uncontrolled tab on first setup,
      // when it runs this exact entry script and no sibling app is present.
      if (data.adopt && pkg.entries.has(data.entry) && !sw.registration.waiting) {
        const clients = (await windows()).filter(c => c.url.startsWith(pkg.scope))
        if (clients.length === 1 && clients[0].id === source.id) await sw.clients.claim()
      }
      reply('ready')
    })().catch(error => reply(error?.name === 'QuotaExceededError' ? 'quota' : 'failed')))
  })
  sw.addEventListener('fetch', event => {
    const key = resource(pkg, event.request)
    if (!key) return
    event.respondWith((async () => {
      try {
        const cache = await sw.caches.open(pkg.name)
        if (key === pkg.index ? await verify(cache, pkg) : await committed(cache, pkg)) {
          const hit = await cache.match(key)
          if (hit && await valid(hit.clone(), pkg.entries.get(key))) {
            const range = event.request.headers.get('range')
            return range && key.endsWith('.mp3') ? audioRange(hit, range) : hit
          }
        }
      } catch { /* Storage can be revoked while the app is open. */ }
      await broadcast('missing')
      try {
        // Never put a live response into the package, nor substitute a
        // different version of a chunk while a game is running.
        if (key === pkg.index) return await fetch(event.request)
        return await download(key, pkg.entries.get(key))
      } catch {
        if (event.request.mode !== 'navigate') return Response.error()
        return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Galerows</title><h1>Galerows</h1><p>O pacote offline está incompleto. Reconecte-se e prepare os jogos novamente no catálogo.</p><button onclick="location.reload()">Tentar novamente</button></html>', {
          status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
        })
      }
    })())
  })
}
