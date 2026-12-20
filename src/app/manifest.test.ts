import { readFileSync } from 'node:fs'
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
