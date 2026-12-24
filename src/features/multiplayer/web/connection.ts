import { check, encode, maxFrame, Receiver, type Kind } from './qr.ts'
import { credential, digest, Grant, identity, invite, Proof } from './admission.ts'
import { gather } from './peer.ts'
import { label, policy } from './policy.ts'

export function connection(side: 'host' | 'guest', hooks: {
  compare: (code: string) => void, active: () => void, receive: (value: string) => Promise<void>, close: (reason: string) => void
}) {
  const opening = new AbortController()
  let ready = false, lastReceived = 0, lastSent = 0
  const { Gate, Limits, link, Serial } = policy()
  const pc = new RTCPeerConnection({ iceServers: [] })
  const receiver = new Receiver(), limits = new Limits()
  let issued = false, host = false, closed = false, busy = false, confirmed = false
  let ticket: { id: string, expires: number }
  let key: Awaited<ReturnType<typeof credential>>
  let grant: Grant, gate: InstanceType<typeof Gate> | undefined, proof: Proof | undefined, channel: RTCDataChannel | undefined
  let offer = '', answer = '', transcript = '', outgoing: string[] = []
  let transportStart = 0, started = 0
  const now = () => performance.now()
  const serial = new Serial(now, stop, () => closed)
  const enqueue = serial.push.bind(serial)
  function stop(reason: string) {
    if (closed) return
    closed = true; hooks.close(reason)
    opening.abort()
    gate?.close(); grant?.revoke()
    clearInterval(timer)
    outgoing = []; offer = answer = transcript = ''; proof = undefined
    channel?.close(); pc.close()
  }
  const timer = setInterval(() => {
    if (closed) return
    if (!issued) return
    if (!proof?.complete && (Date.now() >= ticket.expires || (transportStart && performance.now() - transportStart > 120000))) return stop('expired')
    if (gate && started && !proof?.complete && performance.now() - started > 90000) return stop('auth-timeout')
    if (gate?.phase === 'ativo') {
      if (now() - lastReceived > 8000) return stop('inactive')
      if (now() - lastSent >= 2000) {
        lastSent = now()
        enqueue('heartbeat', async until => gate!.transfer(until, 'alive'))
      }
    }
    gate?.tick()
    if (!lastSent || now() - lastSent < 500) void gate?.observe()
  }, 500)
  function attach(dc: RTCDataChannel) {
    if (closed || channel || dc.label !== label || !dc.ordered || dc.protocol) { dc.close(); return stop('foreign-channel') }
    channel = dc
    dc.onclose = () => stop('channel-closed')
    dc.onerror = () => stop('channel-error')
    dc.onopen = () => enqueue('open', async until => {
      check(!gate && transcript && grant)
      const binding = link(pc, dc, host ? offer : answer, host ? answer : offer)
      await binding.verifyCertificate()
      const context = await digest(JSON.stringify([transcript, label, binding.id]))
      await binding.waitForOpen(until, now, opening.signal, grant)
      check(!closed && now() < until)
      binding.checkLive()
      const g = gate = new Gate({ pc, dc, binding, grant, now, stop })
      binding.ice.addEventListener('selectedcandidatepairchange', () => g.changed())
      for (const target of [binding.ice, binding.sctp, binding.dtls])
        target.addEventListener('statechange', () => { if (target.state === 'closed') stop('transport-closed'); else g.tick() })
      void g.observe()
      if (closed) return
      proof = new Proof(host, key, context)
      started = performance.now()
      g.authenticate(until)
      hooks.compare(transcript.slice(0, 12))
    })
    dc.onmessage = e => {
      let raw: string
      try { raw = limits.accept(e.data, serial.pending, host) } catch { return stop('limit') }
      const g = gate, p = proof
      if (raw === 'ready:' && host && !ready) {
        ready = true
        challenge()
        return
      }
      if (!g || !p || !confirmed) return stop('early')
      if (/^(challenge|response|accepted):/.test(raw)) {
        enqueue('control', async until => {
          check(!p.complete)
          const response = await p.receive(raw)
          g.authenticate(until, response, p.complete)
          if (p.complete) { lastSent = lastReceived = now(); hooks.active() }
        })
      } else {
        enqueue('receive', async until => {
          // Check admission in wire order, after any preceding async proof.
          if (g.phase !== 'ativo') return stop('early')
          g.transfer(until)
          lastReceived = now()
          if (raw !== 'alive') await hooks.receive(raw)
        })
      }
    }
  }
  pc.ondatachannel = e => { if (host) stop('unexpected'); else attach(e.channel) }
  pc.oniceconnectionstatechange = () => {
    if (['closed', 'disconnected', 'failed'].includes(pc.iceConnectionState)) stop('ice')
    else if (gate && !['connected', 'completed'].includes(pc.iceConnectionState)) stop('restart')
  }
  pc.onconnectionstatechange = () => {
    if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) stop('connection')
  }
  async function publish(kind: Kind) {
    const sdp = await gather(pc, host ? await pc.createOffer() : await pc.createAnswer())
    identity(sdp)
    if (host) offer = sdp
    else { answer = sdp; transcript = await digest(JSON.stringify([ticket.id, ticket.expires, offer, answer])) }
    const parts = await encode(kind, ticket, sdp)
    const context = host ? '' : await digest(offer)
    const frames = await Promise.all(parts.map(async part => await key.sign(kind, context, part) + '|' + part))
    grant.pending(); check(!closed)
    outgoing = frames
  }
  async function begin(code?: ReturnType<typeof invite>) {
    try {
      check(!issued && !closed && (side === 'host') === (code === undefined))
      issued = true; host = !code
      const t = code ?? invite()
      ticket = { id: t.id, expires: t.expires }
      grant = new Grant(ticket)
      key = await credential(t.secret, ticket)
      if (host) { attach(pc.createDataChannel(label, { ordered: true })); await publish('offer'); return t }
    } catch { stop('begin'); throw Error('begin') }
  }
  async function accept(raw: string) {
    try {
      check(!closed && !busy && !transportStart && typeof raw === 'string' && raw.length <= maxFrame + 65 && raw[64] === '|')
      busy = true
      grant.pending()
      const kind = host ? 'answer' : 'offer'
      const part = raw.slice(65)
      await key.verify(raw.slice(0, 64), kind, host ? await digest(offer) : '', part)
      const result = await receiver.read(part, kind, ticket)
      check(!closed)
      if (!result.sdp) return false
      check(result.ticket.id === ticket.id && result.ticket.expires === ticket.expires)
      identity(result.sdp)
      outgoing = []
      if (host) {
        answer = result.sdp
        transcript = await digest(JSON.stringify([ticket.id, ticket.expires, offer, answer]))
        transportStart = performance.now()
      } else offer = result.sdp
      grant.pending()
      await pc.setRemoteDescription({ type: kind, sdp: result.sdp })
      if (!host) await publish('answer')
      return true
    } catch { stop('description'); throw Error('description') }
    finally { busy = false }
  }
  function challenge() {
    if (confirmed && ready) enqueue('challenge', async until => {
      gate!.authenticate(until, await proof!.start())
    })
  }
  function confirm() {
    check(!closed && !confirmed && gate && proof)
    confirmed = true
    if (host) challenge()
    else enqueue('ready', async until => gate!.authenticate(until, 'ready:'))
  }
  async function exchange(text?: string) {
    try {
      check(!closed && (!text || text.length <= 24000))
      if (!text) return JSON.stringify([await begin(), ...outgoing])
      const frames = JSON.parse(text)
      check(Array.isArray(frames) && frames.length <= 25)
      if (!host) { check(frames[0]?.secret); await begin(frames.shift()) }
      let done = false
      for (const frame of frames) { check(!done); done = await accept(frame) }
      check(done)
      return host ? '' : JSON.stringify(outgoing)
    } catch { stop('invalid'); throw Error('invalid') }
  }
  function send(value: string) {
    enqueue('send', async until => gate!.transfer(until, value))
  }
  return { exchange, confirm, send, close: () => stop('closed') }
}
