import { expect, it, vi } from 'vitest'
import { connection } from './connection'
import { label } from './policy'

// Keep the real channel handler, serial queue, gate and grant. Control only
// the RTC boundary and the completion of the asynchronous proof.
const proof = vi.hoisted(() => ({ verify: vi.fn<() => Promise<void>>() }))
vi.mock('./admission', async importOriginal => ({
  ...await importOriginal<typeof import('./admission')>(),
  credential: () => ({ verify: vi.fn(), sign: () => 'a'.repeat(64) }),
  digest: () => 'digest', identity: vi.fn(),
  Proof: class {
    complete = false
    async receive() {
      await proof.verify()
      this.complete = true
    }
  },
}))
vi.mock('./peer', () => ({ gather: () => 'answer' }))
vi.mock('./qr', async importOriginal => ({
  ...await importOriginal<typeof import('./qr')>(),
  encode: () => ['part'],
  Receiver: class {
    read(_: string, _kind: string, ticket: unknown) { return { ticket, sdp: 'offer' } }
  },
}))
vi.mock('./policy', async importOriginal => {
  const actual = await importOriginal<typeof import('./policy')>()
  return { ...actual, policy: () => ({
    ...actual.policy(),
    link: () => ({
      ice: new EventTarget(), dtls: new EventTarget(), sctp: new EventTarget(),
      verifyCertificate: vi.fn(), waitForOpen: vi.fn(), checkLive: vi.fn(), id: 1,
    }),
  }) }
})

it.each(['valid', 'invalid', 'premature'] as const)('enforces admission in wire order (%s)', async mode => {
  const valid = mode === 'valid'
  const pc = { close: vi.fn(), setRemoteDescription: vi.fn(), createAnswer: vi.fn(), getStats: () => new Map() }
  vi.stubGlobal('RTCPeerConnection', class { constructor() { return pc } })
  const channel = { label, ordered: true, bufferedAmount: 0, send: vi.fn(), close: vi.fn() }
  const hooks = { close: vi.fn(), active: vi.fn(), compare: vi.fn(), receive: vi.fn(async () => {}) }
  let finish!: () => void
  proof.verify.mockReset().mockImplementationOnce(() => new Promise<void>((resolve, reject) => {
    finish = () => valid ? resolve() : reject(Error('invalid proof'))
  }))
  const guest = connection('guest', hooks)
  try {
    await guest.exchange(JSON.stringify([{ id: 'id', secret: 'secret', expires: Date.now() + 60000 }, 'a'.repeat(64) + '|part']))
    const rtc = pc as unknown as RTCPeerConnection
    const dc = channel as unknown as RTCDataChannel
    rtc.ondatachannel!({ channel: dc } as RTCDataChannelEvent)
    dc.onopen!(new Event('open'))
    await vi.waitFor(() => expect(hooks.compare).toHaveBeenCalled())
    guest.confirm()
    if (mode === 'premature') {
      dc.onmessage!(new MessageEvent('message', { data: 'snapshot' }))
      await vi.waitFor(() => expect(hooks.close).toHaveBeenCalledWith('early'))
      expect(hooks.receive).not.toHaveBeenCalled()
      expect(hooks.active).not.toHaveBeenCalled()
      return
    }
    dc.onmessage!(new MessageEvent('message', { data: 'accepted:proof' }))
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'))
    dc.onmessage!(new MessageEvent('message', { data: 'snapshot' }))
    expect(hooks.close).not.toHaveBeenCalled()
    expect(hooks.receive).not.toHaveBeenCalled()
    finish()
    await vi.waitFor(() => expect(valid ? hooks.receive : hooks.close).toHaveBeenCalledOnce())
    expect(hooks.active).toHaveBeenCalledTimes(valid ? 1 : 0)
    if (valid) {
      expect(hooks.receive).toHaveBeenCalledWith('snapshot')
      expect(hooks.active.mock.invocationCallOrder[0]).toBeLessThan(hooks.receive.mock.invocationCallOrder[0])
      expect(hooks.close).not.toHaveBeenCalled()
    } else expect(hooks.receive).not.toHaveBeenCalled()
  } finally {
    guest.close()
    vi.unstubAllGlobals()
  }
})
