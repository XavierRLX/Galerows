import { check } from './qr.ts'
import { PERSISTENT_ROOM_MAX_FRAME_BYTES as max } from '../persistentProtocol'
import { identity, type Grant } from './admission.ts'

export const label = 'galerows-room-v2'
export type Phase = 'negociando' | 'autenticando' | 'ativo' | 'fechado'

// Each connection owns its scheduler, counters and ICE sample history.
export function policy() {
  function fault(kind: string): never { throw Error(kind) }
  function valid(value: unknown, kind: string): asserts value {
    if (!value) fault(kind)
  }
  function link(pc: RTCPeerConnection, dc: RTCDataChannel, signedLocal: string, signedRemote: string) {
    const sctp = pc.sctp, dtls = sctp?.transport, ice = dtls?.iceTransport
    const local = pc.localDescription?.sdp, remote = pc.remoteDescription?.sdp
    check(local && remote && sctp && dtls && ice && dc.id !== null)
    const id = dc.id, a = identity(local), b = identity(remote)
    check(a.fp !== b.fp && local === signedLocal && remote === signedRemote)
    // Opening may observe the aggregate PC state before its connected event.
    // Only the pre-auth listener can wait. All uses of checkLive remain strict.
    const validateLink = () => {
      valid(pc.sctp === sctp, 'object.sctp')
      valid(sctp.transport === dtls, 'object.dtls')
      valid(dtls.iceTransport === ice, 'object.ice')
      valid(['connected', 'completed'].includes(pc.iceConnectionState), 'ice.pc-state')
      valid(['connected', 'completed'].includes(ice.state), 'ice.transport-state')
      valid(pc.signalingState === 'stable', 'signaling.state')
      valid(dtls.state === 'connected', 'dtls.state')
      valid(dc.readyState === 'open', 'channel.state')
      valid(dc.id === id, 'channel.id')
      valid(dc.label === label, 'channel.label')
      valid(dc.ordered, 'channel.order')
      valid(!dc.negotiated, 'channel.negotiated')
      valid(!dc.protocol, 'channel.protocol')
      valid(dc.maxPacketLifeTime === null, 'channel.life')
      valid(dc.maxRetransmits === null, 'channel.retransmits')
      valid(pc.localDescription?.sdp === local, 'description.local')
      valid(pc.remoteDescription?.sdp === remote, 'description.remote')
    }
    const checkLive = () => {
      valid(pc.connectionState === 'connected', 'connection.state')
      valid(sctp.state === 'connected', 'sctp.state')
      validateLink()
    }
    return {
      ice, id, dtls, sctp, checkLive,
      waitForOpen(until: number, now: () => number, signal: AbortSignal, grant: Grant) {
        return new Promise<void>((resolve, reject) => {
          const listeners = new AbortController()
          const timer = setTimeout(() => finish(false), Math.max(0, Math.ceil(until - now())))
          function finish(ok: boolean) {
            clearTimeout(timer)
            listeners.abort()
            if (ok) resolve()
            else reject(Error('open'))
          }
          const inspect = () => {
            try {
              valid(now() < until && !signal.aborted, 'opening.expired')
              grant.pending()
              validateLink()
              valid(['connecting', 'connected'].includes(pc.connectionState), 'opening.pc')
              valid(['connecting', 'connected'].includes(sctp.state), 'opening.sctp')
              if (pc.connectionState === 'connecting' || sctp.state === 'connecting') {
                return
              }
              checkLive()
              finish(true)
            } catch { finish(false) }
          }
          const opts = { signal: listeners.signal }
          signal.addEventListener('abort', () => finish(false), opts)
          pc.addEventListener('connectionstatechange', inspect, opts)
          pc.addEventListener('iceconnectionstatechange', inspect, opts)
          pc.addEventListener('signalingstatechange', inspect, opts)
          for (const transport of [ice, dtls, sctp]) transport.addEventListener('statechange', inspect, opts)
          for (const event of ['closing', 'close', 'error']) dc.addEventListener(event, () => finish(false), opts)
          inspect()
        })
      },
      async verifyCertificate() {
        if (typeof dtls.getRemoteCertificates !== 'function') return
        const cert = dtls.getRemoteCertificates()[0]
        valid(cert, 'certificate.missing')
        const hash = await crypto.subtle.digest('SHA-256', cert)
        const actual = Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2, '0')).join(':')
        valid(actual.toUpperCase() === b.fp, 'certificate.fingerprint')
      },
    }
  }

  type Binding = ReturnType<typeof link>
  class Limits {
    private since = performance.now()
    private count = 0
    accept(input: unknown, pending: number, host: boolean) {
      check(typeof input === 'string' && input.length <= max && new TextEncoder().encode(input).length <= max && pending < 8)
      if (performance.now() - this.since >= 1000) { this.since = performance.now(); this.count = 0 }
      check(++this.count <= (host ? 32 : 256))
      return input
    }
  }

  type Options = {
    pc: RTCPeerConnection, dc: RTCDataChannel,
    binding: Binding, grant: Grant, now: () => number, stop: (reason: string) => void
  }
  class Serial {
    private tail = Promise.resolve()
    pending = 0
    private now: () => number
    private stop: (reason: string) => void
    private closed: () => boolean
    constructor(now: () => number, stop: (reason: string) => void, closed: () => boolean) {
      this.now = now; this.stop = stop; this.closed = closed
    }
    push(kind: string, job: (until: number) => Promise<void>) {
      if (this.closed()) return
      if (this.pending >= 8) return this.stop('queue')
      this.pending++
      const until = this.now() + 2000
      const timer = setTimeout(() => this.stop('timeout.' + kind), 2000)
      this.tail = this.tail.then(async () => {
        try {
          if (this.closed()) return
          valid(this.now() < until, 'queue.deadline')
          await job(until)
        } catch { this.stop(kind) }
        finally { this.pending--; clearTimeout(timer) }
      })
    }

  }

  class Gate {
    phase: Phase = 'autenticando'

    private options: Options
    private sampling = false

    constructor(opts: Options) {
      this.options = opts

    }
    close() {
      if (this.phase === 'fechado') return
      this.phase = 'fechado'
      this.options.grant.revoke()
    }
    private end(reason: string) {
      this.close()
      this.options.stop(reason)
    }
    private live(until: number) {
      const { now, binding, grant } = this.options
      valid(this.phase !== 'fechado', 'closed')
      valid(now() < until, 'deadline')
      binding.checkLive()
      if (this.phase === 'autenticando') grant.pending()
      else grant.active()
    }
    private send(frame: string, until: number) {
      this.live(until)
      const { dc } = this.options
      const bytes = new TextEncoder().encode(frame).length
      valid(bytes <= max && dc.bufferedAmount + bytes <= max * 4, 'pressure')
      try { dc.send(frame) } catch { fault('send.exception') }
    }
    tick() {
      if (this.phase === 'fechado') return
      try { this.live(Infinity) } catch { this.end('invalid-link') }
    }
    changed() {

      void this.observe()
    }
    // No wait or dependency on this observer in the message scheduler.
    async observe() {
      if (this.phase === 'fechado') return
      const { ice } = this.options.binding
      try {
        const pair = ice.getSelectedCandidatePair?.()
        if (pair?.local.type === 'relay' || pair?.remote.type === 'relay') return this.end('relay')
      } catch { /* Optional ICE diagnostics */ }
      if (this.sampling) return
      this.sampling = true
      try {
        const report = await this.options.pc.getStats()
        if (Array.from(report.values()).some(row => row.candidateType === 'relay')) return this.end('relay')

      } catch { /* Optional ICE diagnostics */ }
      finally { this.sampling = false }
    }
    authenticate(until: number, frame?: string, admit = false) {
      valid(this.phase === 'autenticando', 'auth.phase')
      this.live(until)
      if (frame) {
        valid(/^(ready|challenge|response|accepted):/.test(frame), 'auth.type')
        this.send(frame, until)
      }
      if (admit) {
        this.options.grant.consume()
        this.phase = 'ativo'
      }
    }
    transfer(until: number, frame?: string) {
      valid(this.phase === 'ativo', 'inactive')
      this.live(until)
      if (frame !== undefined) this.send(frame, until)
    }
  }
  return { link, Gate, Limits, Serial }
}
