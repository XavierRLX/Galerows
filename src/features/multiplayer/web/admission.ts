import { check, lifetime, maxBytes, validateSDP, type Ticket } from './qr.ts'

const bytes = (s: string) => new TextEncoder().encode(s)
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), n => n.toString(16).padStart(2, '0')).join('')
export const nonce = () => hex(crypto.getRandomValues(new Uint8Array(32)).buffer)
const valid = (s: string) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
export const digest = async (s: string) => hex(await crypto.subtle.digest('SHA-256', bytes(s)))
export function invite() {
  return { secret: nonce(), id: crypto.randomUUID() as string, expires: Date.now() + lifetime }
}

export function identity(sdp: string) {
  validateSDP(sdp)
  check(bytes(sdp).length <= maxBytes && !/[^\x20-\x7e\r\n]/.test(sdp))
  const lines = sdp.split('\r\n')
  check(lines.pop() === '' && lines.every(l => /^[a-z]=[ -~]+$/.test(l)))
  function one(name: string, format: RegExp) {
    const rows = lines.filter(l => l.toLowerCase().startsWith('a=' + name + ':'))
    check(rows.length === 1 && format.test(rows[0]))
    return rows[0].split(':').slice(1).join(':')
  }
  const fp = one('fingerprint', /^a=fingerprint:sha-256 (?:[\da-f]{2}:){31}[\da-f]{2}$/i).slice(8).toUpperCase()
  const user = one('ice-ufrag', /^a=ice-ufrag:[\w+/]{4,256}$/)
  const pass = one('ice-pwd', /^a=ice-pwd:[\w+/]{22,256}$/)
  one('sctp-port', /^a=sctp-port:5000$/)
  one('setup', /^a=setup:(active|passive|actpass)$/)
  for (const line of lines) {
    check(!/^a=\s*(remote-candidates|ice-lite|crypto|key-mgmt|identity|tls-id)[: ]?/i.test(line))
    if (!/^a=\s*candidate/i.test(line)) continue
    const m = /^a=candidate:[\w+/.-]{1,32} 1 (udp|tcp) (\d{1,10}) ([a-f\d:.]+|[a-z\d-]+\.local) (\d{1,5}) typ host((?: (?:generation \d+|network-id \d+|network-cost \d+|ufrag [\w+/]+|tcptype (?:active|passive|so)))*)$/i.exec(line)
    check(m && m[5].split(' ').every((token, i) => i % 2 === 0 || token === token.toLowerCase()) && +m[2] > 0 && +m[2] <= 0xffffffff && +m[4] >= 1 && +m[4] <= 65535)
    const addr = m[3]
    check(/^[a-z\d-]{1,63}\.local$/i.test(addr) ||
      (/^\d{1,3}(\.\d{1,3}){3}$/.test(addr) && addr.split('.').every(n => +n <= 255)) ||
      (addr.includes(':') && !!new URL('https://[' + addr + ']/').hostname))
    const ext = m[5].trim().split(' ')
    const keys = ext.filter((_, i) => !(i % 2))
    check(new Set(keys).size === keys.length && keys.includes('tcptype') === (m[1].toLowerCase() === 'tcp'))
    if (keys.includes('ufrag')) check(ext[ext.indexOf('ufrag') + 1] === user)
  }
  return { fp, user, pass }
}

export async function credential(secret: string, ticket: Ticket) {
  check(valid(secret))
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(secret.match(/../g)!, v => parseInt(v, 16)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
  const input = (domain: string, parts: readonly string[]) => bytes(JSON.stringify(['galerows-room-v2', ticket.id, ticket.expires, domain, ...parts]))
  return {
    async sign(domain: string, ...parts: string[]) { return hex(await crypto.subtle.sign('HMAC', key, input(domain, parts))) },
    async verify(tag: string, domain: string, ...parts: string[]) {
      check(valid(tag))
      check(await crypto.subtle.verify('HMAC', key, Uint8Array.from(tag.match(/../g)!, v => parseInt(v, 16)), input(domain, parts)))
    },
  }
}

export class Grant {
  private consumed = false
  private revoked = false
  readonly deadline: number
  constructor(ticket: Ticket) {
    check(Number.isSafeInteger(ticket.expires) && ticket.expires > Date.now() && ticket.expires <= Date.now() + lifetime)
    this.deadline = ticket.expires
  }
  pending() { check(!this.revoked && !this.consumed && Date.now() < this.deadline) }
  consume() { this.pending(); this.consumed = true }
  active() { check(!this.revoked && this.consumed) }
  revoke() { this.revoked = true }
}

export class Proof {
  private step = 0
  private a = ''
  private b = ''
  readonly host: boolean
  private key: Awaited<ReturnType<typeof credential>>
  private binding: string
  constructor(host: boolean, key: Awaited<ReturnType<typeof credential>>, binding: string) {
    this.host = host; this.key = key; this.binding = binding
  }
  async start() {
    check(this.host && this.step === 0)
    this.step = 1; this.a = nonce()
    return 'challenge:' + this.a + ':' + await this.key.sign('host', this.binding, this.a)
  }
  async receive(frame: string) {
    const fields = frame.split(':')
    const [type, n, mac] = fields
    if (!this.host && this.step === 0) {
      check(fields.length === 3 && type === 'challenge' && valid(n))
      this.step = 1
      await this.key.verify(mac, 'host', this.binding, n)
      this.a = n; this.b = nonce()
      return 'response:' + this.b + ':' + await this.key.sign('guest', this.binding, this.a, this.b)
    }
    check(this.step === 1)
    this.step = -1
    if (this.host) {
      check(fields.length === 3 && type === 'response' && valid(n))
      await this.key.verify(mac, 'guest', this.binding, this.a, n)
      const result = await this.key.sign('accepted', this.binding, this.a, n)
      this.step = 2
      return 'accepted:' + result
    }
    check(type === 'accepted' && fields.length === 2)
    await this.key.verify(n, 'accepted', this.binding, this.a, this.b)
    this.step = 2
  }
  get complete() { return this.step === 2 }
}
