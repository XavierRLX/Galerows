// Chrome DevTools Protocol over a private pipe. Only this run's fresh profile is reused.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const games = new Map([
  ['adedonha', 'Adedonha'], ['cidade-dorme', 'Cidade Dorme'], ['impostor-da-palavra', 'Impostor da Palavra'],
  ['mimica', 'Mímica'], ['nem-ferrando', 'Nem Ferrando'], ['pista-unica', 'Pista Única'],
  ['quem-sou-eu', 'Quem Sou Eu'], ['taboo', 'Dica Proibida'], ['top-10', 'Top 10'], ['ultima-pista', 'Última Pista'],
])
// Require route-specific rendered content, not just a changed hash.
const localContent = new Map([
  ['adedonha', 'Monte a folha da galera'], ['cidade-dorme', 'Quem está na cidade?'],
  ['impostor-da-palavra', 'Quem vai jogar?'], ['mimica', 'Cada jogador ou equipe faz uma mímica por rodada.'],
  ['nem-ferrando', 'Limite de Ferros'], ['pista-unica', 'Quem vai jogar?'],
  ['quem-sou-eu', 'Passe o celular para a galera'], ['taboo', 'Permitir pulos'],
  ['top-10', 'Quem começa mediando?'],
])
const multiplayer = new Set(['pista-unica', 'impostor-da-palavra', 'cidade-dorme'])
const blocked = ['__lan-diagnostic', '__lan-core', '__lan-room-v2', '__lan-room',
  'settings/multiplayer-help', 'experiments/qr-webrtc',
  ...['impostor-room', 'impostor-game', 'impostor-result', 'cidade-dorme'].map(p => '__prototype/' + p)]

export async function browserSmoke(pkg) {
  await mkdir('w8.local', { recursive: true })
  const profile = await mkdtemp(resolve('w8.local/chrome-'))
  try {
    await run(pkg, profile, false)
    await run(pkg, profile, true)
    for (const path of ['?utm_source=share', 'index.html?utm_source=share']) {
      await run(pkg, profile, true, path)
    }
  } finally { await rm(profile, { recursive: true, force: true, maxRetries: 3 }) }
}

async function run(pkg, profile, offline, path = '') {
  const bin = process.env.CHROME_BIN || (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome')
  const chrome = spawn(bin, ['--headless', '--no-first-run', '--no-default-browser-check', '--lang=pt-BR',
    '--disable-background-networking', '--remote-debugging-pipe', '--user-data-dir=' + profile],
  { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
  await once(chrome, 'spawn')
  const done = new Promise(resolve => chrome.once('exit', resolve))
  const pending = new Map()
  let stopped = false
  function disconnect() {
    stopped = true
    for (const settle of pending.values()) settle({ error: true })
  }
  chrome.once('exit', disconnect)
  chrome.once('error', disconnect)
  chrome.stdio[3].on('error', disconnect)
  chrome.stdio[4].on('error', disconnect)
  let id = 0, buffer = '', sessionId, responses = 0, errors = 0
  chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
    const lines = (buffer + chunk).split('\0')
    buffer = lines.pop()
    for (const line of lines) {
      const msg = JSON.parse(line)
      if (msg.id) pending.get(msg.id)?.(msg)
      if (!sessionId || msg.sessionId !== sessionId) continue
      const { method, params: p } = msg
      if (method === 'Network.responseReceived') {
        responses++
        if (p.response.status >= 400 || (offline && !p.response.fromServiceWorker)) errors++
      }
      if ((method === 'Network.loadingFailed' && !p.canceled) || method === 'Runtime.exceptionThrown' ||
        (method === 'Runtime.consoleAPICalled' && p.type === 'error') ||
        (method === 'Log.entryAdded' && p.entry.level === 'error')) errors++
    }
  })
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      if (stopped) return reject(new Error('Chrome disconnected'))
      const key = ++id
      const timeout = setTimeout(() => {
        pending.delete(key)
        reject(new Error('CDP timeout'))
      }, 20000)
      pending.set(key, msg => {
        clearTimeout(timeout)
        pending.delete(key)
        if (msg.error) reject(new Error('CDP failed'))
        else resolve(msg.result)
      })
      chrome.stdio[3].write(JSON.stringify({ method, params, id: key, sessionId }) + '\0')
    })
  }
  async function js(expression) {
    const reply = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
    assert(!reply.exceptionDetails, 'browser evaluation failed')
    return reply.result.value
  }
  async function wait(expression, label, seconds = 15) {
    const end = Date.now() + seconds * 1000
    while (Date.now() < end) {
      if (await js(expression)) return
      await sleep(120)
    }
    assert.fail('timeout ' + label)
  }
  async function clickButton(pattern, label) {
    const button = `[...document.querySelectorAll('button')].find(b => !b.disabled && b.offsetWidth && ${pattern}.test(b.innerText.trim()))`
    await wait('!!' + button, label)
    await js(button + '.click()')
  }
  const go = path => js('location.hash=' + JSON.stringify('#/jogar' + path))
  const policy = `document.querySelector('a[href$="privacy.html"]')?.href===${JSON.stringify(pkg.scope + 'privacy.html')}`
  const ready = 'document.querySelector("[data-offline]")?.dataset.offline==="ready"'
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
    sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId
    for (const api of ['Network', 'Runtime', 'Log', 'Page']) await send(api + '.enable')
    await send('Network.setCacheDisabled', { cacheDisabled: true })
    await send('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
    const entry = pkg.scope + (offline ? path + '#/jogar' : '')
    const navigation = await send('Page.navigate', { url: entry })
    assert(!navigation.errorText, 'document navigation failed')
    if (!offline) {
      await wait(policy, 'landing policy')
      assert(await js('navigator.serviceWorker.getRegistrations().then(r=>!r.length)'), 'unexpected worker on landing')
      await go('')
      await wait('!!document.querySelector("[data-offline=idle] button")', 'catalog')
      for (let i = 0; i < 3; i++) {
        await js('document.querySelector("[role=dialog] button")?.click()')
        await sleep(350)
      }
      await js('document.querySelector("[data-offline] button").click()')
    }
    await wait(ready, 'verified offline package', 180)
    assert(await js(`navigator.serviceWorker.getRegistration().then(async r => r.scope===${JSON.stringify(pkg.scope)}
      && r.active===navigator.serviceWorker.controller && !r.waiting && (await caches.keys()).includes(${JSON.stringify(pkg.name)}))`), 'worker identity')
    if (path) {
      assert(await js('!navigator.onLine && location.href===' + JSON.stringify(entry)), 'cold query navigation')
      assert(await js(`caches.open(${JSON.stringify(pkg.name)}).then(async cache =>
        (await cache.keys()).every(request => !new URL(request.url).search))`), 'query cached')
      assert(responses && !errors, 'cold query response failure')
      console.log('cold offline query', path.startsWith('index') ? 'index' : 'base', { responses, errors })
      return
    }
    await go('/settings/privacy')
    await wait(policy, 'settings policy')
    if (!offline) {
      for (const path of blocked) {
        await go('/' + path)
        await wait('/^#\\/jogar\\/?$/.test(location.hash) && !!document.querySelector("[data-offline]")', path)
      }
      console.log('blocked routes', blocked.length)
      // Exercise the actual catalog shortcut, not just direct lobby hashes.
      for (const [action, suffix, lobbyButton] of [
        [/^Criar sala/i, '/criar', 'Convidar amigo'],
        [/^Entrar em sala/i, '/entrar', 'Ler QR do convite'],
      ]) {
        await go('')
        await wait(ready, 'catalog before Minha Galera')
        const group = `document.querySelector('button[aria-label="Minha Galera"]')`
        await wait('!!' + group, 'Minha Galera')
        await js(group + '.click()')
        await wait(`location.hash==="#/jogar/players" && !!document.querySelector('button[aria-label="Multiplayer local"]')`, 'group mode')
        await clickButton(/^Multiplayer local/i, 'group multiplayer')
        await clickButton(action, 'group room action ' + suffix)
        await wait('location.hash===' + JSON.stringify('#/jogar/__lan-lobby-v2' + suffix)
          + ' && [...document.querySelectorAll("button")].some(b => !b.disabled && b.textContent.trim()==='
          + JSON.stringify(lobbyButton) + ')', 'group lobby ' + suffix)
        console.log('Minha Galera multiplayer', suffix)
      }
      for (const suffix of ['', '/entrar', '/criar']) {
        await go('')
        await wait(ready, 'catalog before lobby')
        const route = '/__lan-lobby-v2' + suffix
        await go(route)
        const entry = suffix === '/entrar' ? 'Ler QR do convite' : 'Convidar amigo'
        await wait('location.hash===' + JSON.stringify('#/jogar' + route)
          + ' && [...document.querySelectorAll("button")].some(b => !b.disabled && b.textContent.trim()==='
          + JSON.stringify(entry) + ')', route)
        console.log('web lobby', route)
      }
    } else {
      assert(await js('!navigator.onLine'), 'offline mode')
      for (const [id, title] of games) {
        await go('/games/' + id)
        await wait('document.querySelector("h1")?.innerText===' + JSON.stringify(title), id)
        if (multiplayer.has(id)) {
          await clickButton(/^Multiplayer local/i, 'multiplayer ' + id)
          await wait('/criar sala/i.test(document.body.innerText) && /entrar em sala/i.test(document.body.innerText)', 'room actions ' + id)
          await clickButton(/^1 celular/i, 'single device ' + id)
          await clickButton(/^Configurar partida · 1 celular/i, 'local setup ' + id)
        } else {
          assert(!await js('/multiplayer local|criar sala|entrar em sala/i.test(document.body.innerText)'), 'LAN ' + id)
          await clickButton(/^(Configurar partida|Começar|Criar temas|Abrir baralho)/, 'local entry ' + id)
        }
        const next = '/games/' + id + (id === 'ultima-pista' ? '/play' : '/setup')
        const rendered = id === 'ultima-pista'
          ? `!!document.querySelector('[role="group"][aria-label="Ordem das cartas"]')?.getClientRects().length`
          : '[...document.querySelectorAll("h1,h2,p")].some(h => h.textContent.trim()==='
            + JSON.stringify(localContent.get(id)) + ' && h.getClientRects().length>0 && getComputedStyle(h).visibility==="visible")'
        await wait('location.hash.includes(' + JSON.stringify(next) + ') && ' + rendered, 'local content ' + id)
        console.log('offline local interaction', id)
      }
    }
    await sleep(300)
    console.log(offline ? 'cold offline' : 'online', { responses, errors })
    assert(responses && !errors, 'network, console or worker failure')
  } finally {
    sessionId = undefined
    try {
      if (!stopped) await send('Browser.close')
    } finally {
      if (chrome.exitCode === null && !chrome.signalCode) {
        const timer = setTimeout(() => chrome.kill('SIGKILL'), 5000)
        await done
        clearTimeout(timer)
      }
    }
  }
}
