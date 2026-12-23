import { check } from './qr.ts'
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
