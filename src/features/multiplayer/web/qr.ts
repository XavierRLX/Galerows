// Nothing in the wire format is safe to log. The digest detects mixed frames,
// not the identity of the sender. Only exchange with the person in front of you.
export const lifetime = 180_000
export const chunkSize = 620
export const maxParts = 24
export const maxFrame = chunkSize + 160
export const maxBytes = 10_000
export type Kind = 'offer' | 'answer'
export type Ticket = { id: string, expires: number }

export function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Dados inválidos, incompatíveis ou vencidos')
}

export function validateSDP(sdp: string) {
  check(typeof sdp === 'string' && sdp.length <= maxBytes && sdp.startsWith('v=0\r\n'))
  const lines = sdp.split(/\r?\n/)
  const media = lines.filter(line => line.startsWith('m='))
  check(media.length === 1 && /^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0]))
  for (const field of ['ice-ufrag:', 'ice-pwd:', 'fingerprint:', 'sctp-port:']) {
    check(lines.some(line => line.startsWith('a=' + field) && line.length > field.length + 2))
  }
  const candidates = lines.filter(line => /^a=candidate:/i.test(line))
  check(candidates.length && candidates.length <= 32)
  for (const line of candidates) {
    check(/^a=candidate:\S+ 1 (udp|tcp) \d+ \S+ \d+ typ host( |$)/i.test(line))
  }
}

async function digest(data: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data))
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

function validTicket({ id, expires }: Ticket) {
  const now = Date.now()
  check(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id))
  check(Number.isSafeInteger(expires) && expires > now && expires <= now + lifetime)
}

export async function encode(kind: Kind, ticket: Ticket, sdp: string) {
  check(kind === 'offer' || kind === 'answer')
  validTicket(ticket)
  validateSDP(sdp)
  const bytes = new TextEncoder().encode(sdp)
  check(bytes.length <= maxBytes)
  const data = btoa(String.fromCharCode(...bytes))
  const count = Math.ceil(data.length / chunkSize)
  check(count <= maxParts)
  const header = ['W2', kind, ticket.id, ticket.expires, count].join('|')
  const hash = await digest(header + '|' + data)
  return Array.from({ length: count }, (_, i) =>
    [header, hash, i + 1, data.slice(i * chunkSize, (i + 1) * chunkSize)].join('|'))
}

export class Receiver {
  private header = ''
  private parts = new Map<number, string>()
  private used = false
  expires = 0

  async read(frame: string, expected: Kind, ticket?: Ticket) {
    check(!this.used && typeof frame === 'string' && frame.length <= maxFrame)
    const fields = frame.split('|')
    const [version, kind, id, time, total, hash, index, body] = fields
    check(fields.length === 8 && version === 'W2' && kind === expected)
    check(/^\d{13}$/.test(time) && /^[1-9]\d?$/.test(total) && /^[1-9]\d?$/.test(index))
    const expires = Number(time), count = Number(total), number = Number(index)
    validTicket({ id, expires })
    if (expected === 'answer') check(ticket && ticket.id === id && ticket.expires === expires)
    check(count <= maxParts && number <= count && /^[A-Za-z0-9+/]{43}=$/.test(hash))
    check(body.length <= chunkSize && body.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(body))
    if (number < count) check(body.length === chunkSize && !body.includes('='))
    const header = fields.slice(0, 6).join('|')
    check(!this.header || this.header === header)
    check(!this.parts.has(number) || this.parts.get(number) === body)
    this.header = header
    this.expires = expires
    this.parts.set(number, body)
    const progress = this.parts.size + '/' + count
    if (this.parts.size < count) return { progress }
    this.used = true
    const data = Array.from({ length: count }, (_, i) => this.parts.get(i + 1)).join('')
    this.parts.clear()
    check(await digest(fields.slice(0, 5).join('|') + '|' + data) === hash)
    const raw = atob(data)
    check(raw.length <= maxBytes && btoa(raw) === data)
    const sdp = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, c => c.charCodeAt(0)))
    validateSDP(sdp)
    validTicket({ id, expires })
    return { progress, sdp, ticket: { id, expires } }
  }
}
