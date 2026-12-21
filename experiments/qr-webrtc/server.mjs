import http from 'node:http'
import { isIPv4 } from 'node:net'
import https from 'node:https'
import { readFileSync, readdirSync } from 'node:fs'
import { join, extname } from 'node:path'

export function server(tls) {
  const dir = join(import.meta.dirname, 'site.local')
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  const assets = new Map([['/', 'index.html']])
  for (const file of readdirSync(join(dir, 'assets'))) {
    if (/^index-[\w-]+\.(js|css)$/.test(file)) assets.set('/assets/' + file, 'assets/' + file)
  }
  const serve = (req, res) => {
    const file = assets.get(req.url)
    if (!file || req.method !== 'GET') return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' })
    res.end(readFileSync(join(dir, file)))
  }
  return tls ? https.createServer(tls, serve) : http.createServer(serve)
}

if (import.meta.main) {
  const { W2_BIND, W2_CERT, W2_KEY } = process.env
  const tls = W2_BIND ? { cert: readFileSync(W2_CERT), key: readFileSync(W2_KEY) } : undefined
  if (W2_BIND && (!isIPv4(W2_BIND) || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(W2_BIND))) {
    throw new Error('Escolha uma interface IPv4 privada')
  }
  server(tls).listen(4292, W2_BIND || '127.0.0.1', () => console.log(tls ? 'HTTPS local em 4292' : 'http://127.0.0.1:4292/'))
}
