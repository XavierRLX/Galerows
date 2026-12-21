import { check } from './qr.ts'

export const label = 'w2-probe'
export function message(raw: unknown) {
  check(typeof raw === 'string' && /^(ping|pong):[1-9]\d{0,3}$/.test(raw))
  const [kind, seq] = raw.split(':')
  return { kind, seq: Number(seq) }
}

export function selected(stats: RTCStatsReport) {
  const transports = Array.from(stats.values()).filter(s => s.type === 'transport' && s.selectedCandidatePairId)
  check(transports.length === 1)
  const pair = stats.get(transports[0].selectedCandidatePairId)
  check(pair?.type === 'candidate-pair' && pair.state === 'succeeded' && pair.id === transports[0].selectedCandidatePairId)
  const local = stats.get(pair.localCandidateId)
  const remote = stats.get(pair.remoteCandidateId)
  check(local?.candidateType === 'host' && remote?.candidateType === 'host')
  check(local.protocol === 'udp' || local.protocol === 'tcp')
  // Opaque ID stays in memory for change detection only.
  return { id: pair.id, protocol: local.protocol as string }
}

export async function gather(pc: RTCPeerConnection, desc: RTCSessionDescriptionInit) {
  await pc.setLocalDescription(desc)
  if (pc.iceGatheringState !== 'complete') {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => finish(false), 12_000)
      function finish(ok: boolean) {
        clearTimeout(timer)
        pc.removeEventListener('icegatheringstatechange', changed)
        pc.removeEventListener('signalingstatechange', changed)
        if (ok) resolve()
        else reject(new Error('Coleta ICE interrompida'))
      }
      function changed() {
        if (pc.signalingState === 'closed') finish(false)
        else if (pc.iceGatheringState === 'complete') finish(true)
      }
      pc.addEventListener('icegatheringstatechange', changed)
      pc.addEventListener('signalingstatechange', changed)
      changed()
    })
  }
  check(pc.localDescription?.type === desc.type && pc.localDescription.sdp)
  return pc.localDescription.sdp
}
