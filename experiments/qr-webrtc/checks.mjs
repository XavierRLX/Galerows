import test from 'node:test'
import assert from 'node:assert/strict'
import { encode, lifetime, maxBytes, maxFrame, maxParts, Receiver, validateSDP } from './qr.ts'
import { message, selected } from './peer.ts'

const sample = [
  'v=0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
  'a=ice-ufrag:fixture', 'a=ice-pwd:fixture', 'a=fingerprint:fixture',
  'a=sctp-port:5000', 'a=candidate:1 1 udp 1 fixture.local 9 typ host', '',
].join('\r\n')
const ticket = () => ({ id: crypto.randomUUID(), expires: Date.now() + lifetime })
const large = sample + 'a=x:' + 'x'.repeat(1800) + '\r\n'
const change = (line, pos, value) => {
  const fields = line.split('|')
  fields[pos] = value
  return fields.join('|')
}
const read = frame => new Receiver().read(frame, 'offer')
const [one] = await encode('offer', ticket(), sample)

test('single QR', async () => {
  assert.equal((await read(one)).sdp, sample)
})
test('multipart answer in reverse order, including identical repeats', async () => {
  const t = ticket()
  const frames = await encode('answer', t, large)
  assert.ok(frames.length > 2)
  const receiver = new Receiver()
  const accept = frame => receiver.read(frame, 'answer', t)
  assert.equal((await accept(frames.at(-1))).progress, '1/' + frames.length)
  let completed
  for (const frame of frames.reverse()) completed = await accept(frame)
  assert.deepEqual(completed.ticket, t)
  assert.equal(completed.sdp, large)
  await assert.rejects(accept(frames[0]))
})
test('answer must refer to the original offer and expiry', async () => {
  const t = ticket()
  const [frame] = await encode('answer', t, sample)
  await assert.rejects(read(frame))
  await assert.rejects(new Receiver().read(frame, 'answer'))
  await assert.rejects(new Receiver().read(frame, 'answer', ticket()))
  await assert.rejects(new Receiver().read(frame, 'answer', { ...t, expires: t.expires - 1 }))
})
test('reject expiry during assembly and excessive future validity', async ctx => {
  ctx.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const t = ticket()
  const frames = await encode('offer', t, large)
  const receiver = new Receiver()
  await receiver.read(frames[0], 'offer')
  await assert.rejects(encode('offer', { ...t, expires: t.expires + 1 }, sample))
  ctx.mock.timers.tick(lifetime)
  await assert.rejects(receiver.read(frames[1], 'offer'))
  await assert.rejects(encode('offer', t, sample))
})
test('mixed, conflicting and corrupted parts', async () => {
  const t = ticket()
  const [first, second] = await encode('offer', t, large)
  const receiver = new Receiver()
  await receiver.read(first, 'offer')
  await assert.rejects(receiver.read(change(second, 6, '1'), 'offer'))
  await assert.rejects(receiver.read((await encode('offer', t, large + 'x'))[1], 'offer'))
  await assert.rejects(receiver.read((await encode('offer', ticket(), large))[1], 'offer'))
  await assert.rejects(read(one.slice(0, -4) + 'aaaa'))
})
test('size bounds on input, output and reassembly', async () => {
  const limit = sample.padEnd(maxBytes, 'x')
  const frames = await encode('offer', ticket(), limit)
  assert.ok(frames.length <= maxParts && frames.every(f => f.length <= maxFrame))
  await assert.rejects(encode('offer', ticket(), limit + 'x'))
  await assert.rejects(encode('offer', ticket(), sample + 'á'.repeat(maxBytes / 2)))
  await assert.rejects(read('x'.repeat(maxFrame + 1)))
})
for (const [name, pos, value] of [
  ['version', 0, 'W3'], ['role', 1, 'test'], ['id', 2, 'x'], ['time', 3, 'NaN'],
  ['count', 4, maxParts + 1], ['digest', 5, 'x'], ['zero', 6, 0], ['index', 6, 2],
  ['decimal', 6, 1.5], ['empty', 7, ''], ['encoding', 7, '!!!!'],
]) test('reject malformed ' + name, () => assert.rejects(read(change(one, pos, value))))
test('invalid SDP and unexpected transports', () => {
  for (const s of ['', sample.replace('host','relay'), sample.replace('host','srflx'),
    sample.replace('application','audio'), sample.replace('a=candidate:', 'x='),
    sample.replace('ice-pwd:', 'x:'), sample + 'm=video 9 UDP\r\n']) {
    assert.throws(() => validateSDP(s))
  }
})
test('bounded probes only', () => {
  assert.deepEqual(message('ping:1'), { kind: 'ping', seq: 1 })
  assert.deepEqual(message('pong:9999'), { kind: 'pong', seq: 9999 })
  for (const raw of ['ping:0','ping:01','pong:-1','ping:10000','pong:1\n','x','ping:1:x',null,{},new ArrayBuffer(4)]) {
    assert.throws(() => message(raw))
  }
})
test('selected pair from transport, no fallback to guessed or nominated pair', () => {
  const stats = new Map([
    ['t', { type: 'transport', selectedCandidatePairId: 'p' }],
    ['p', { id: 'p', type: 'candidate-pair', localCandidateId: 'a', remoteCandidateId: 'b', state: 'succeeded' }],
    ['a', { candidateType: 'host', protocol: 'udp' }], ['b', { candidateType: 'host' }],
  ])
  assert.deepEqual(selected(stats), { id: 'p', protocol: 'udp' })
  for (const key of stats.keys()) {
    const copy = new Map(stats)
    copy.delete(key)
    assert.throws(() => selected(copy))
  }
  stats.get('b').candidateType = 'relay'
  assert.throws(() => selected(stats))
})

test('ICE does not return a partial description', async () => {
  const { gather } = await import('./peer.ts')
  const pc = Object.assign(new EventTarget(), {
    iceGatheringState: 'gathering', localDescription: { type: 'offer', sdp: 'partial' },
    setLocalDescription: async () => {},
  })
  const result = gather(pc, { type: 'offer' })
  await new Promise(resolve => setImmediate(resolve))
  pc.localDescription.sdp = 'complete'
  pc.iceGatheringState = 'complete'
  pc.dispatchEvent(new Event('icegatheringstatechange'))
  assert.equal(await result, 'complete')
})

test('isolated server denies repository, source, signaling and game paths', async () => {
  const { server } = await import('./server.mjs')
  const app = server()
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + app.address().port
  try {
    for (const path of ['/main.ts','/server.mjs','/src/main.tsx','/jogar','/signal','/.env','/package.json']) {
      assert.equal((await fetch(origin + path)).status, 404)
    }
    assert.equal((await fetch(origin, { method: 'POST' })).status, 404)
  } finally { app.close() }
})
