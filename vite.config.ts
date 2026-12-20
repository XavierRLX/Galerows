import { offlineBuild } from './scripts/offlineBuild.ts'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    offlineBuild(),
    {
      name: 'galerows-manifest',
      apply: 'build',
      generateBundle() {
        // Manifest id resolves from the origin, unlike scope and start_url.
        const fileName = 'site.webmanifest'
        const manifest = JSON.parse(readFileSync(new URL('./public/site.webmanifest', import.meta.url), 'utf8'))
        manifest.id = new URL(this.environment.config.base, 'https://localhost').pathname
        this.emitFile({ type: 'asset', fileName, source: JSON.stringify(manifest, null, 2) })
      },
    },
  ],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
