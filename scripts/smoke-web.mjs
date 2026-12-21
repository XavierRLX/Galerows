// Node 22+. GET only. Pin the aggregate of the approved release, not a hash supplied by the server.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { packageFor, valid } from './offline-worker.mjs'
import { browserSmoke } from './smoke-browser.mjs'

const sites = new Map([
  ['/', 'https://galerows.com.br/'],
  ['/Galerows/', 'https://xavierrlx.github.io/Galerows/'],
])
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const get = url => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) })

export function checkUpgrade(response, site) {
  assert([301, 302, 307, 308].includes(response.status) &&
    response.headers.get('location') === site, 'HTTP must redirect directly to the expected HTTPS URL')
}

export async function smoke(target, expected, browser = true) {
  const url = new URL(target)
  const site = sites.get(url.pathname)
  const local = url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  assert(site && target === url.origin + url.pathname && (local || target === site), 'unexpected host or base')
  assert(/^[a-f0-9]{64}$/.test(expected), 'expected SHA-256 required')
  if (!local) {
    const response = await get(site.replace('https:', 'http:'))
    await response.body?.cancel()
    checkUpgrade(response, site)
  }
  console.log(local ? 'loopback only, no HTTPS/DNS validation' : 'HTTP upgrade OK', url.pathname)

  async function read(path, mime) {
    const response = await get(target + path)
    assert(response.status === 200, 'HTTP ' + response.status + ' ' + (path || 'base'))
    if (mime) assert(mime.test(response.headers.get('content-type') || ''), 'MIME ' + path)
    return response
  }

  const raw = await (await read('offline-inventory.json', /^application\/json\b/i)).text()
  const inventory = JSON.parse(raw)
  let pkg
  try { pkg = packageFor(target, inventory) }
  catch { assert.fail('invalid inventory, scope or resource path') }
  const sw = await (await read('sw.js', /^(text|application)\/javascript\b/i)).text()
  assert(sw.endsWith('startWorker(self, ' + raw + ')\n'), 'worker inventory mismatch')
  const digests = new Map([['sw.js', hash(sw)], ['offline-inventory.json', hash(raw)]])
  const docs = new Map()
  const queue = inventory.files.values()
  async function verify() {
    for (const file of queue) {
      const response = await read(file.path, file.path.endsWith('.webmanifest') ? /^application\/manifest\+json\b/i : null)
      if (['site.webmanifest', 'privacy.html', 'index.html'].includes(file.path)) docs.set(file.path, await response.clone().text())
      assert(await valid(response, file), 'integrity or MIME ' + file.path)
      digests.set(file.path, file.hash)
    }
  }
  await Promise.all(Array.from({ length: 5 }, verify))
  const html = docs.get('index.html')
  assert(await (await read('', /^text\/html\b/i)).text() === html, 'base differs from index')
  assert(html.includes('rel="canonical" href="' + site + '"') &&
    html.includes('property="og:url" content="' + site + '"') &&
    docs.get('privacy.html')?.includes('rel="canonical" href="' + site + 'privacy.html"'), 'canonical')
  assert(html.includes('rel="manifest" href="' + url.pathname + 'site.webmanifest"'), 'manifest link')
  const m = JSON.parse(docs.get('site.webmanifest'))
  assert(new URL(m.id, url.origin).href === target && new URL(m.scope, target).href === target &&
    new URL(m.start_url, target).href === target + '#/jogar' && m.display === 'standalone', 'manifest identity')
  for (const icon of ['180x180:any', '192x192:any', '512x512:any', '512x512:maskable']) {
    assert(m.icons.some(i => i.sizes + ':' + i.purpose === icon && i.type === 'image/png' &&
      pkg.entries.has(new URL(i.src, target).href)), 'manifest icon ' + icon)
  }
  // Same format as LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256.
  const aggregate = hash([...digests.keys()].sort().map(p => digests.get(p) + '  ./' + p + '\n').join(''))
  assert(aggregate === expected, 'unexpected release SHA-256')
  console.log('verified', digests.size, 'files', aggregate, 'version', pkg.version)
  if (browser) await browserSmoke(pkg)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [url, digest, option] = process.argv.slice(2)
  try {
    assert(url && digest && (!option || option === '--http-only') && process.argv.length <= 5,
      'node scripts/smoke-web.mjs URL SHA256 [--http-only]')
    await smoke(url, digest, !option)
    console.log(option ? 'PASS HTTP ONLY' : 'PASS HTTP + CHROME')
  } catch (error) {
    console.error('FAIL', error instanceof assert.AssertionError ? error.message : error.cause?.code || error.name)
    process.exitCode = 1
  }
}
