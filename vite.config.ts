import { offlineBuild } from './scripts/offlineBuild.ts'
import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import pkg from './package.json' with { type: 'json' }

const publicSites = new Map([
  ['/Galerows/', 'https://xavierrlx.github.io/Galerows/'],
  ['/', 'https://galerows.com.br/'],
])

function siteMetadata(): Plugin {
  let site: string | undefined
  return {
    name: 'galerows-site-metadata',
    apply: 'build',
    configResolved(config) { site = publicSites.get(config.base) },
    transformIndexHtml() {
      if (!site) return
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: site } },
        { tag: 'meta', attrs: { property: 'og:url', content: site } },
        { tag: 'meta', attrs: { property: 'og:image', content: site + 'assets/brand/galerows-app-icon-512.png' } },
      ]
    },
    generateBundle() {
      if (site) {
        const policy = readFileSync(new URL('./public/privacy.html', import.meta.url), 'utf8')
        this.emitFile({ type: 'asset', fileName: 'privacy.html',
          source: policy.replace('href="./privacy.html"', 'href="' + site + 'privacy.html"') })
      }
      // Manifest id resolves from the origin, unlike scope and start_url.
      const fileName = 'site.webmanifest'
      const manifest = JSON.parse(readFileSync(new URL('./public/site.webmanifest', import.meta.url), 'utf8'))
      manifest.id = new URL(this.environment.config.base, 'https://localhost').pathname
      this.emitFile({ type: 'asset', fileName, source: JSON.stringify(manifest, null, 2) })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    offlineBuild(),
    siteMetadata(),
  ],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
