import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { checkUpgrade, smoke } from './smoke-web.mjs'

const hash = text => createHash('sha256').update(text).digest('hex')
const site = 'https://galerows.com.br/'
const sizes = ['180x180', '192x192', '512x512', '512x512']
const manifest = { id: '/', scope: './', start_url: './#/jogar', display: 'standalone',
  icons: sizes.map((size, i) => ({ src: './icon.png', type: 'image/png', sizes: size, purpose: i === 3 ? 'maskable' : 'any' })) }

function fixture(change) {
  const data = {
    'index.html': `<link rel="canonical" href="${site}"><meta property="og:url" content="${site}"><link rel="manifest" href="/site.webmanifest">`,
    'privacy.html': `<link rel="canonical" href="${site}privacy.html">`,
    'assets/game.js': 'export default 1', 'assets/game.css': 'body{}', 'icon.png': 'fixture',
    'site.webmanifest': JSON.stringify(manifest), ...change,
  }
  const files = Object.entries(data).map(([path, body]) => ({ path, hash: hash(body), bytes: Buffer.byteLength(body) }))
  const raw = JSON.stringify({ base: '/', version: 'a'.repeat(64), files })
  data['offline-inventory.json'] = raw
  data['sw.js'] = 'startWorker(self, ' + raw + ')\n'
  return { data, digest: hash(Object.keys(data).sort().map(p => hash(data[p]) + '  ./' + p + '\n').join('')) }
}

async function probe({ change, fault, expected } = {}) {
  const { data, digest } = fixture(change)
  const server = createServer((req, res) => {
    const path = req.url.slice(1) || 'index.html'
    const type = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png',
      webmanifest: 'application/manifest+json', json: 'application/json' }[path.split('.').pop()]
    res.setHeader('Content-Type', type)
    if (!fault?.(path, res)) res.end(data[path])
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try { await smoke('http://127.0.0.1:' + server.address().port + '/', expected || digest, false) }
  finally { server.close(); server.closeAllConnections() }
}

test('matching fixture', () => probe())
test('upgrade only to exact public site', () => {
  checkUpgrade(Response.redirect(site, 301), site)
  for (const res of [new Response(), Response.redirect('https://example.org/'), Response.redirect(site + 'other')]) {
    assert.throws(() => checkUpgrade(res, site))
  }
})
for (const target of ['http://galerows.com.br/', 'https://example.org/', site + 'Galerows/', site + '?x=1']) {
  test('reject unexpected destination ' + target, () => assert.rejects(smoke(target, 'a'.repeat(64)), /unexpected host/))
}
for (const [name, options, error] of [
  ['wrong release', { expected: '0'.repeat(64) }, /SHA-256/],
  ['wrong canonical', { change: { 'privacy.html': '<html>' } }, /canonical/],
  ['wrong launch URL', { change: { 'site.webmanifest': JSON.stringify({ ...manifest, start_url: './' }) } }, /identity/],
  ['missing icons', { change: { 'site.webmanifest': JSON.stringify({ ...manifest, icons: [] }) } }, /icon/],
  ['wrong scope', { change: { 'site.webmanifest': JSON.stringify({ ...manifest, scope: '/other/' }) } }, /identity/],
  ['worker MIME', { fault: (p, r) => p === 'sw.js' && r.writeHead(200, { 'Content-Type': 'text/html' }).end('html') }, /MIME/],
  ['worker mismatch', { fault: (p, r) => p === 'sw.js' && r.end('other') }, /worker inventory/],
  ['redirect', { fault: (p, r) => p === 'sw.js' && r.writeHead(302, { Location: site }).end() }, /HTTP 302/],
  ['missing chunk', { fault: (p, r) => p === 'assets/game.js' && r.writeHead(404).end() }, /HTTP 404/],
  ['same-size corruption', { fault: (p, r) => p === 'assets/game.js' && r.end('export default 2') }, /integrity/],
]) test(name, () => assert.rejects(probe(options), error))
