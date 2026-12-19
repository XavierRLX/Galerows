import { build } from 'vite'
import { join } from 'node:path'
const root = import.meta.dirname
await build({
  root, configFile: false, envFile: false, publicDir: false,
  cacheDir: join(root, 'cache.local'), base: './',
  build: { outDir: join(root, 'site.local'), target: 'es2022' },
})
