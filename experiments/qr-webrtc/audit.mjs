// Inspect both public graphs in memory. Never write an application distribution.
import { build } from 'vite'
import { resolve } from 'node:path'
const root = resolve(import.meta.dirname, '../..')
for (const base of ['/Galerows/', '/']) {
  const result = await build({
    root, base, configFile: resolve(root, 'vite.config.ts'), configLoader: 'native',
    cacheDir: resolve(import.meta.dirname, 'cache.local'), logLevel: 'error',
    build: { write: false, copyPublicDir: false, outDir: resolve(import.meta.dirname, 'audit.local') },
  })
  const modules = result.output.flatMap(item => item.type === 'chunk' ? item.moduleIds : [])
  const matches = modules.filter(path => path.includes('/experiments/'))
  const markers = result.output.filter(item => /qr-webrtc|w2-probe|LAN inconclusiva/.test(item.code ?? item.source))
  console.log({ base, publicModules: modules.length, experimentalModules: matches.length, experimentalMarkers: markers.length })
  if (!modules.length || matches.length || markers.length) process.exitCode = 1
}
