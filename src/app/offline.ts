import { isPublicWeb } from './appMode'

type Result = 'ready' | 'missing' | 'failed' | 'quota'
type Phase = Result | 'idle' | 'unsupported' | 'checking' | 'saving' | 'reopen' | 'waiting' | 'updateFailed'
export type OfflineState = { phase: Phase, count?: number, total?: number }
const channel = 'galerows:offline'
const limit = 180_000

function installed(worker: ServiceWorker, updating: boolean) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => finish(false), limit)
    function finish(ok: boolean) {
      clearTimeout(timer)
      worker.removeEventListener('statechange', changed)
      if (ok) resolve()
      else reject(Error('install'))
    }
    function changed() {
      if (worker.state === 'redundant') finish(false)
      else if (worker.state === 'activated' || (updating && worker.state === 'installed')) finish(true)
    }
    worker.addEventListener('statechange', changed)
    changed()
  })
}

function request(worker: ServiceWorker, repair: boolean, adopt: boolean) {
  return new Promise<Result>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel()
    const timer = setTimeout(() => { port1.close(); reject(Error('timeout')) }, limit)
    port1.onmessage = ({ data }) => {
      clearTimeout(timer)
      port1.close()
      resolve(data.state)
    }
    worker.postMessage({
      type: channel, action: repair ? 'repair' : 'check', adopt,
      entry: document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src,
    }, [port2])
  })
}

// Owned by the catalog. Leaving the screen detaches listeners, never the worker.
export function watchOffline(show: (state: OfflineState) => void) {
  if (!isPublicWeb() || !window.isSecureContext || !navigator.serviceWorker) {
    show({ phase: 'unsupported' })
    return
  }
  const container = navigator.serviceWorker
  const scope = new URL(import.meta.env.BASE_URL, location.origin).href
  const script = scope + 'sw.js'
  const events = new AbortController()
  const { signal } = events
  let running = false
  let registration: ServiceWorkerRegistration | undefined
  let state: Phase = 'idle'
  function report(phase: Phase, count?: number, total?: number) {
    state = phase
    if (!signal.aborted) show({ phase, count, total })
  }
  function refresh() { void run(false) }
  async function run(explicit: boolean) {
    if (running || signal.aborted) return
    running = true
    const update = explicit && (state === 'ready' || state === 'updateFailed')
    try {
      let reg = await container.getRegistration(scope)
      if (reg?.scope !== scope) reg = undefined
      if (!reg && !explicit) return report('idle')
      report('checking')
      if (reg && [reg.active, reg.installing, reg.waiting].some(w => w && w.scriptURL !== script)) {
        return report('unsupported')
      }
      const first = !reg
      reg ??= await container.register(script, { type: 'module', scope, updateViaCache: 'none' })
      if (registration !== reg) {
        registration = reg
        reg.addEventListener('updatefound', refresh, { signal })
      }
      if (update && navigator.onLine && !reg.waiting) await reg.update()
      if (reg.installing) await installed(reg.installing, !!reg.active)
      const repair = explicit && !first && !update
      if (reg.waiting && reg.active) {
        const next = await request(reg.waiting, repair, false)
        return report(next === 'ready' ? 'waiting' : next)
      }
      const worker = reg.active ?? reg.waiting
      if (!worker) throw Error('activation')
      if (worker.state !== 'activated') await installed(worker, false)
      const result = await request(worker, repair, explicit && !container.controller)
      report(result === 'ready' && container.controller !== worker ? 'reopen' : result)
    } catch (error) {
      if (state === 'quota' || (error instanceof DOMException && error.name === 'QuotaExceededError')) report('quota')
      else report(update ? 'updateFailed' : 'failed')
    } finally { running = false }
  }
  container.addEventListener('message', ({ data, source }) => {
    if (!source || !('scriptURL' in source) || source.scriptURL !== script || data?.type !== channel) return
    if (data.state === 'missing') refresh()
    else if (running && ['saving', 'checking', 'quota'].includes(data.state)) report(data.state, data.count, data.total)
  }, { signal })
  for (const event of ['focus', 'pageshow', 'online', 'offline']) window.addEventListener(event, refresh, { signal })
  container.addEventListener('controllerchange', refresh, { signal })
  refresh()
  return { stop: () => events.abort(), prepare: () => run(true) }
}
