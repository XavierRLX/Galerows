import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { check, encode, lifetime, maxFrame, Receiver, type Ticket } from './qr.ts'
import { gather, label, message, selected } from './peer.ts'

const el = (id: string) => document.getElementById(id)!
const text = (id: string, value: string) => { el(id).textContent = value }
const input = el('input') as HTMLTextAreaElement
const output = el('output') as HTMLTextAreaElement
const qr = el('qr') as HTMLCanvasElement
const video = el('video') as HTMLVideoElement
const scan = el('scan') as HTMLButtonElement
const ping = el('ping') as HTMLButtonElement
let current: ReturnType<typeof session> | undefined

function reset(reason = 'Escolha o papel deste aparelho') {
  const old = current
  current = undefined
  old?.close()
  for (const id of ['show', 'receive', 'ping']) el(id).hidden = true
  for (const id of ['metrics', 'pair', 'progress', 'counts', 'clock', 'camera']) text(id, '')
  el('roles').hidden = false
  input.value = output.value = ''
  qr.width = 0
  document.querySelector('details')!.open = false
  text('state', reason)
}

function session(host: boolean) {
  const pc = new RTCPeerConnection({ iceServers: [] })
  const start = performance.now()
  const elapsed = () => Math.round(performance.now() - start)
  let active = true, reading = false, connected = false, scanning = false
  let cameraRequest = 0
  let stream: MediaStream | undefined
  let channel: RTCDataChannel | undefined
  let ticket: Ticket | undefined
  let receiver = new Receiver()
  let frames: string[] = [], index = 0
  let pairId = '', sent = 0, received = 0, confirmed = 0, last = 0
  let deadline = Date.now() + lifetime
  let failure = 'Falha na negociação. Reinicie o teste.'
  const stop = (reason: string) => { if (active) reset(reason) }
  const attempt = async (action: () => Promise<void>) => {
    try { await action() } catch { stop(failure) }
  }

  function stopCamera() {
    cameraRequest++
    scanning = false
    stream?.getTracks().forEach(track => track.stop())
    stream = undefined
    video.srcObject = null
    video.hidden = true
    scan.textContent = 'Ler pela câmera'
  }

  function close() {
    active = false
    clearInterval(timer)
    stopCamera()
    channel?.close()
    pc.close()
    receiver = new Receiver()
    frames = []
    ticket = undefined
  }

  async function verify() {
    const info = selected(await pc.getStats())
    check(active && (!pairId || info.id === pairId))
    pairId = info.id
    text('pair', 'Par selecionado host/host · ' + info.protocol.toUpperCase() + ' · LAN não comprovada')
  }

  function counts() {
    text('counts', 'Enviados ' + sent + ' · Recebidos ' + received + ' · Confirmados ' + confirmed)
  }

  function attach(dc: RTCDataChannel) {
    check(!channel && dc.label === label && dc.ordered && !dc.protocol)
    channel = dc
    dc.onclose = () => stop('Canal encerrado. Faça novo pareamento.')
    dc.onerror = () => stop('Erro no canal. Faça novo pareamento.')
    dc.onopen = () => void attempt(async () => {
      failure = 'Par ausente, incompatível ou alterado. Canal bloqueado.'
      await verify()
      check(Date.now() < deadline)
      connected = true
      frames = []
      ticket = undefined
      receiver = new Receiver()
      output.value = ''
      qr.width = 0
      el('show').hidden = el('receive').hidden = true
      stopCamera()
      text('state', 'Canal de teste aberto em ' + elapsed() + ' ms')
      text('clock', '')
      counts()
      ping.hidden = ping.disabled = false
    })
    dc.onmessage = event => void attempt(async () => {
      failure = 'Mensagem inválida ou par não verificável. Canal bloqueado.'
      const m = message(event.data)
      check(connected)
      await verify()
      if (m.kind === 'ping') {
        check(m.seq === received + 1)
        dc.send('pong:' + ++received)
      } else {
        check(sent > confirmed && m.seq === sent)
        confirmed = sent
        ping.disabled = false
        text('clock', 'Ida e volta em ' + (elapsed() - last) + ' ms')
      }
      counts()
    })
  }

  const timer = setInterval(() => {
    if (connected) {
      if (sent > confirmed && elapsed() - last > 6000) return stop('Pulso sem resposta. Pareie novamente.')
      void attempt(verify)
    } else {
      if (Date.now() >= deadline) return stop('Prazo encerrado. Faça novo pareamento.')
      text('clock', 'Restam ' + Math.ceil((deadline - Date.now()) / 1000) + ' s para parear')
    }
  }, 1000)
  pc.onconnectionstatechange = () => {
    if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) stop('Conexão perdida. Pareie novamente.')
  }
  pc.oniceconnectionstatechange = () => {
    if (['failed', 'disconnected'].includes(pc.iceConnectionState)) stop('ICE interrompido. Pareie novamente.')
  }
  pc.ondatachannel = e => void attempt(async () => { check(!host); attach(e.channel) })

  function draw(step: number) {
    if (!frames.length) return
    document.querySelector('details')!.open = false
    index = (index + step + frames.length) % frames.length
    output.value = frames[index]
    text('part', (host ? 'Oferta' : 'Resposta') + ' · ' + (index + 1) + '/' + frames.length)
    void QRCode.toCanvas(qr, output.value, { scale: 6, margin: 4, errorCorrectionLevel: 'M' })
      .catch(() => { if (active) text('part', 'QR indisponível. Use o código manual.') })
  }

  async function publish() {
    failure = 'Falha na coleta ICE ou descrição incompatível. Confira a rede.'
    text('state', 'Coletando candidatos ICE…')
    const before = elapsed()
    const desc = host ? await pc.createOffer() : await pc.createAnswer()
    const sdp = await gather(pc, desc)
    check(active && ticket)
    frames = await encode(host ? 'offer' : 'answer', ticket, sdp)
    check(active)
    text('metrics', 'ICE e preparo em ' + (elapsed() - before) + ' ms · ' + new TextEncoder().encode(sdp).length + ' bytes · ' + frames.length + ' partes')
    el('show').hidden = false
    draw(0)
    text('state', host ? 'Mostre todas as partes e leia a resposta abaixo.' : 'Mostre todas as partes ao anfitrião.')
    el('receive').hidden = !host
  }

  async function accept(raw: string) {
    if (!active || reading || el('receive').hidden) return
    reading = true
    failure = 'Parte inválida, misturada ou vencida. Reinicie nos dois aparelhos.'
    await attempt(async () => {
      check(raw.length <= maxFrame)
      check(Date.now() < deadline)
      const result = await receiver.read(raw, host ? 'answer' : 'offer', ticket)
      check(active)
      deadline = receiver.expires
      text('progress', 'Partes recebidas ' + result.progress)
      if (!result.sdp) return
      stopCamera()
      el('receive').hidden = el('show').hidden = true
      frames = []
      output.value = input.value = ''
      qr.width = 0
      ticket = result.ticket
      text('state', 'Estabelecendo o canal…')
      failure = 'Descrição recusada. Faça novo pareamento.'
      await pc.setRemoteDescription({ type: host ? 'answer' : 'offer', sdp: result.sdp })
      check(active)
      if (!host) await publish()
      else deadline = Math.min(deadline, Date.now() + 25_000)
    })
    reading = false
  }

  async function camera() {
    if (scanning) return stopCamera()
    const request = ++cameraRequest
    scanning = true
    scan.textContent = 'Parar câmera'
    text('camera', '')
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (request !== cameraRequest || !active) { media.getTracks().forEach(t => t.stop()); return }
      stream = media
      video.hidden = false
      video.srcObject = media
      await video.play()
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      while (active && scanning && stream === media) {
        const w = canvas.width = Math.min(960, video.videoWidth)
        const h = canvas.height = Math.round(video.videoHeight * w / video.videoWidth)
        ctx.drawImage(video, 0, 0, w, h)
        const found = jsQR(ctx.getImageData(0, 0, w, h).data, w, h)
        if (found) await accept(found.data)
        await new Promise(resolve => setTimeout(resolve, 220))
      }
    } catch {
      if (!active || request !== cameraRequest) return
      stopCamera()
      text('camera', 'Câmera indisponível. Confira o HTTPS e a permissão ou use o código manual.')
    }
  }

  return {
    close, draw, camera, accept,
    pulse: () => attempt(async () => {
      check(connected && channel && confirmed === sent && sent < 9999)
      ping.disabled = true
      await verify()
      last = elapsed()
      channel.send('ping:' + ++sent)
      counts()
    }),
    begin: () => attempt(async () => {
      el('roles').hidden = true
      text('prompt', host ? 'Ler resposta' : 'Ler oferta')
      if (!host) {
        el('receive').hidden = false
        text('state', 'Leia todas as partes da oferta.')
        return
      }
      ticket = { id: crypto.randomUUID(), expires: deadline }
      attach(pc.createDataChannel(label))
      await publish()
    }),
  }
}

function start(host: boolean) {
  reset()
  try {
    check(window.isSecureContext && crypto.subtle)
    current = session(host)
    void current.begin()
  } catch { reset('Use HTTPS confiável ou localhost com suporte a WebRTC.') }
}
el('host').onclick = () => start(true)
el('guest').onclick = () => start(false)
el('reset').onclick = () => reset()
el('prev').onclick = () => current?.draw(-1)
el('next').onclick = () => current?.draw(1)
scan.onclick = () => void current?.camera()
ping.onclick = () => void current?.pulse()
el('apply').onclick = () => {
  const raw = input.value
  input.value = ''
  void current?.accept(raw)
}
window.addEventListener('pagehide', () => reset())
window.addEventListener('offline', () => reset('Interface offline. Confira a rede e pareie novamente.'))
reset()
