import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { Plugin } from 'vite'

const digest = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex')

export function offlineBuild(): Plugin {
  return {
    name: 'galerows-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const { base, publicDir } = this.environment.config
        const sources = new Map<string, string | Uint8Array>()
        for (const file of readdirSync(publicDir, { recursive: true, withFileTypes: true })) {
          if (!file.isFile()) continue
          const disk = join(file.parentPath, file.name)
          sources.set(relative(publicDir, disk).replaceAll('\\', '/'), readFileSync(disk))
        }
        for (const file of Object.values(bundle)) {
          sources.set(file.fileName, file.type === 'chunk' ? file.code : file.source)
        }
        if (!sources.has('index.html')) this.error('Missing Galerows entry')
        const files = [...sources.keys()].sort().map(path => {
          const data = sources.get(path)!
          return { path, bytes: Buffer.byteLength(data), hash: digest(data) }
        })
        const worker = readFileSync(new URL('./offline-worker.mjs', import.meta.url), 'utf8')
        const version = digest(JSON.stringify({ base, files, worker: digest(worker) }))
        const source = JSON.stringify({ base, version, files })
        this.emitFile({ type: 'asset', fileName: 'offline-inventory.json', source })
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker + '\nstartWorker(self, ' + source + ')\n' })
      },
    },
  }
}
