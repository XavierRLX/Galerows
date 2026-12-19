// Run the browser with a dedicated profile and a private debugging pipe.
// No frame, description, candidate or browser console output crosses the pipe.
import { spawn } from 'node:child_process'
import { mkdtempDisposableSync } from 'node:fs'
import { once } from 'node:events'
import { join } from 'node:path'
import { server } from './server.mjs'

async function exercise() {
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const at = (doc, id) => doc.getElementById(id)
  const state = doc => at(doc, 'state').textContent
  const click = (doc, id) => at(doc, id).click()
  const visible = (doc, id) => !at(doc, id).hidden
  const wait = async (fn, stage) => {
    for (let i = 0; i < 90; i++) {
      if (fn()) return
      await sleep(100)
    }
    throw new Error(stage)
  }
  const a = document
  const frame = document.createElement('iframe')
  frame.src = '/'
  document.body.append(frame)
  await wait(() => frame.contentDocument?.getElementById('host')?.onclick, 'frame')
  const b = frame.contentDocument
  const results = []
  const transfer = async (from, to, camera) => {
    await wait(() => visible(from, 'show'), 'generate')
    const count = Number(at(from, 'part').textContent.split('/').pop())
    results.push(at(from, 'metrics').textContent)
    let redraw
    if (camera) {
      Object.defineProperty(to.defaultView.navigator.mediaDevices, 'getUserMedia', {
        configurable: true, value: async () => {
          const canvas = document.createElement('canvas')
          canvas.width = canvas.height = 800
          const context = canvas.getContext('2d')
          const stream = canvas.captureStream(10)
          redraw = setInterval(() => {
            const source = at(from, 'qr')
            if (!source.width) return
            context.fillStyle = 'white'
            context.fillRect(0, 0, 800, 800)
            context.drawImage(source, (800 - source.width) / 2, (800 - source.height) / 2)
          }, 100)
          return stream
        },
      })
      click(to, 'scan')
    }
    for (let n = 1; n <= count; n++) {
      if (!camera) {
        at(to, 'input').value = at(from, 'output').value
        click(to, 'apply')
      }
      await wait(() => at(to, 'progress').textContent.endsWith(' ' + n + '/' + count), 'decode')
      if (n < count) click(from, 'next')
    }
    clearInterval(redraw)
  }
  try {
    click(b, 'guest')
    Object.defineProperty(b.defaultView.navigator.mediaDevices, 'getUserMedia', {
      configurable: true, value: async () => { throw new Error('denied') },
    })
    click(b, 'scan')
    await wait(() => at(b, 'camera').textContent.includes('indisponível'), 'denial')
    results.push('camera denial + manual fallback OK')
    at(b, 'input').value = 'invalid'
    click(b, 'apply')
    await wait(() => state(b).includes('inválida'), 'reject')
    results.push('malformed rejected')
    for (const camera of [false, true]) {
      const [host, guest] = camera ? [b, a] : [a, b]
      click(host, 'host')
      click(guest, 'guest')
      await transfer(host, guest, camera)
      await transfer(guest, host, camera)
      await wait(() => visible(a, 'ping') && visible(b, 'ping'), 'connect')
      for (const doc of [a, b]) {
        click(doc, 'ping')
        await wait(() => at(doc, 'counts').textContent.endsWith('Confirmados 1'), 'pulse')
        results.push([state(doc), at(doc, 'pair').textContent, at(doc, 'clock').textContent])
      }
      results.push(camera ? 'QR roundtrip OK' : 'manual roundtrip OK')
      if (camera) {
        host.defaultView.RTCPeerConnection.prototype.getStats = async () => new Map()
        click(host, 'ping')
        await wait(() => state(host).includes('bloqueado'), 'stats')
        results.push('missing stats blocked OK')
      } else click(host, 'reset')
      await wait(() => visible(guest, 'roles'), 'close')
      if (at(guest, 'output').value || at(host, 'output').value) throw new Error('reset')
      results.push('remote close + reset OK')
    }
    return { ok: true, results }
  } catch (err) {
    const stages = ['generate','decode','connect','pulse','close','reject','reset','stats','denial']
    return { ok: false, stage: stages.includes(err.message) ? err.message : 'browser', results,
      video: [a,b].map(doc => [at(doc,'video').videoWidth,at(doc,'progress').textContent]), status: [state(a),state(b),at(a,'camera').textContent,at(b,'camera').textContent] }
  }
}

const app = server()
app.listen(0, '127.0.0.1')
await once(app, 'listening')
const profile = mkdtempDisposableSync(join(import.meta.dirname, 'profile.local-'))
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-background-networking','--no-first-run','--no-default-browser-check',
  '--remote-debugging-pipe','--incognito','--user-data-dir=' + profile.path,
  'about:blank',
], { stdio: ['ignore','ignore','ignore','pipe','pipe'] })
const pending = new Map()
let buffer = '', seq = 0
chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
  buffer += chunk
  while (buffer.includes('\0')) {
    const i = buffer.indexOf('\0')
    const reply = JSON.parse(buffer.slice(0, i))
    buffer = buffer.slice(i + 1)
    pending.get(reply.id)?.(reply.result)
    pending.delete(reply.id)
  }
})
function send(method, params = {}, sessionId) {
  return new Promise(resolve => {
    const id = ++seq
    pending.set(id, resolve)
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
  })
}
const timeout = setTimeout(() => { chrome.kill(); app.close(); process.exitCode = 1 }, 90000)
try {
  console.log((await send('Browser.getVersion')).product)
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Page.navigate', { url: 'http://127.0.0.1:' + app.address().port + '/' }, sessionId)
  await new Promise(r => setTimeout(r, 700))
  const response = await send('Runtime.evaluate', { expression: '(' + exercise + ')()', awaitPromise: true, returnByValue: true }, sessionId)
  const result = response?.result?.value
  console.log(JSON.stringify(result ?? { ok: false }))
  if (!result?.ok) process.exitCode = 1
} finally {
  clearTimeout(timeout)
  if (chrome.exitCode === null && chrome.signalCode === null) {
    const exited = once(chrome, 'exit')
    chrome.kill()
    await exited
  }
  profile.remove()
  app.close()
}
