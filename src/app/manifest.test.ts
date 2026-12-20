import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { build } from 'vite'

it.each(['/', '/Galerows/'])('emits one base-specific identity and catalog launch for %s', async base => {
  const result = await build({ base, configLoader: 'native', logLevel: 'error', build: { write: false } })
  if (!('output' in result)) throw new Error('Missing web build output')
  const getAsset = (name: string) => {
    const file = result.output.find(item => item.fileName === name)
    if (file?.type !== 'asset') throw new Error('Missing ' + name)
    return String(file.source)
  }
  expect(getAsset('index.html')).toContain('href="' + base + 'site.webmanifest"')
  const site = base === '/' ? 'https://galerows.com.br/' : 'https://xavierrlx.github.io/Galerows/'
  const html = getAsset('index.html')
  expect(html.match(/rel="canonical"/g)).toHaveLength(1)
  expect(html).toContain('rel="canonical" href="' + site + '"')
  expect(html).toContain('property="og:url" content="' + site + '"')
  expect(html).toContain('property="og:image" content="' + site + 'assets/brand/galerows-app-icon-512.png"')
  expect(getAsset('privacy.html')).toContain('rel="canonical" href="' + site + 'privacy.html"')
  const inventory = JSON.parse(getAsset('offline-inventory.json'))
  expect(inventory.base).toBe(base)
  expect(getAsset('sw.js')).toContain(JSON.stringify(inventory))
  const assets = new Map<string, string | Uint8Array>()
  for (const path of readdirSync('public', { recursive: true, withFileTypes: true })) {
    if (path.isFile()) {
      const name = path.parentPath + '/' + path.name
      assets.set(name.slice('public/'.length), readFileSync(name))
    }
  }
  for (const file of result.output) {
    if (!['sw.js', 'offline-inventory.json'].includes(file.fileName)) {
      assets.set(file.fileName, file.type === 'chunk' ? file.code : file.source)
    }
  }
  expect(inventory.files).toEqual([...assets.keys()].sort().map(path => ({
    path, bytes: Buffer.byteLength(assets.get(path)!),
    hash: createHash('sha256').update(assets.get(path)!).digest('hex'),
  })))
  const worker = createHash('sha256').update(readFileSync('scripts/offline-worker.mjs')).digest('hex')
  expect(inventory.version).toBe(createHash('sha256').update(JSON.stringify({ base, files: inventory.files, worker })).digest('hex'))
  const manifest = JSON.parse(getAsset('site.webmanifest'))
  const url = 'https://example.org' + base + 'site.webmanifest'
  expect(new URL(manifest.id, new URL(url).origin).pathname).toBe(base)
  expect(new URL(manifest.scope, url).pathname).toBe(base)
  expect(new URL(manifest.start_url, url).href).toBe('https://example.org' + base + '#/jogar')
  expect(result.output.flatMap(item => item.type === 'chunk' ? item.moduleIds : []).filter(id => id.includes('/experiments/'))).toEqual([])
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map((icon: { sizes: string, purpose: string }) => icon.sizes + ':' + icon.purpose).sort())
    .toEqual(['180x180:any', '192x192:any', '512x512:any', '512x512:maskable'])
  for (const icon of manifest.icons) {
    expect(new URL(icon.src, url).pathname).toMatch(new RegExp('^' + base))
    const file = readFileSync('public/' + icon.src)
    expect(icon.type).toBe('image/png')
    expect(file.readUInt32BE(16) + 'x' + file.readUInt32BE(20)).toBe(icon.sizes)
  }
}, 20000)
