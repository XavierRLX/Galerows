import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import { LanQrScanner } from '../lan/LanQrScanner'
import { LobbyRoomView } from '../lan/lobby/LobbyRoomView'
import { LanScreenHeader } from '../lan/lobby/LanScreenHeader'
import { armCityAutomaticNarrator } from '../lan/lobby/cidadeAutomaticAudio'
import { webRoom } from './room'
import './invite.css'

type Room = ReturnType<typeof webRoom>
type View = Parameters<Parameters<typeof webRoom>[1]>[0]

export default function WebLobby({ initialMode }: { initialMode?: 'entry' | 'join' | 'create' }) {
  const host = initialMode !== 'join'
  const navigate = useNavigate()
  const { search, state } = useLocation()
  const fromMinhaGalera = state?.fromMinhaGalera === true
  const room = useRef<Room | null>(null)
  const current = useRef<ReturnType<Room['connect']> | null>(null)
  const [view, setView] = useState<View>()
  const [output, setOutput] = useState('')
  const [input, setInput] = useState('')
  const [qr, setQr] = useState('')
  const [code, setCode] = useState('')
  const [scan, setScan] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [failure, setFailure] = useState('')
  function compare(value: string) {
    setCode(value)
    setWaiting(false)
    setOutput('')
    setQr('')
    setInput('')
    setScan(false)
    setConfirmed(false)
    if (!value) current.current = null
  }
  useEffect(() => {
    function stop() {
      room.current?.close()
      room.current = null
      compare('')
      setView(undefined)
      setFailure('Sala interrompida. Volte e entre com outro convite.')
    }
    function start() {
      if (!window.isSecureContext || !window.RTCPeerConnection || !crypto.randomUUID) {
        setFailure('Use um navegador com WebRTC em HTTPS.')
        return
      }
      const session = webRoom(host, setView, compare)
      room.current = session
      const gameId = new URLSearchParams(search).get('game')
      if (host && gameId && ['pista-unica', 'impostor-da-palavra', 'cidade-dorme'].includes(gameId))
        void session.action('SELECT_GAME', { gameId })
    }
    start()
    window.addEventListener('pagehide', stop)
    document.addEventListener('freeze', stop)
    return () => {
      room.current?.close()
      window.removeEventListener('pagehide', stop)
      document.removeEventListener('freeze', stop)
    }
  }, [host, search])
  const exit = () => { room.current?.close(); navigate(fromMinhaGalera ? '/players' : '/') }
  async function exchange(text?: string) {
    setWaiting(true)
    setInput('')
    let peer
    try {
      peer = current.current ?? room.current!.connect()
    } catch {
      setWaiting(false)
      setFailure('Não foi possível abrir o canal. Confira se o navegador permite WebRTC.')
      return
    }
    current.current = peer
    try {
      const result = await peer.exchange(text)
      if (current.current !== peer || !result) return
      setWaiting(false)
      setOutput(result)
      try {
        const image = await QRCode.toDataURL(result, { width: 720, errorCorrectionLevel: 'L' })
        if (current.current === peer) setQr(image)
      } catch { /* Long descriptions use manual transfer. */ }
    } catch { peer.close() }
  }
  const snapshot = view?.snapshot
  const full = (snapshot?.roomState.members.length ?? 0) >= 6
  const invitation = <section className="pl03-panel web-invite">
    {host && failure && <p role="alert">{failure}</p>}
    <p>Na mesma rede, mantenham esta tela aberta. Sair encerra a conexão. Até seis pessoas, uma entrada por vez.</p>
    {code ? <>
      <p>Comparem nos dois aparelhos. Confirmem apenas se os códigos forem iguais.</p>
      <strong>{code}</strong>
      <button className="pl03-primary-btn" disabled={confirmed} onClick={() => { current.current?.confirm(); setConfirmed(true) }}>
        {confirmed ? 'Aguardando a outra pessoa…' : 'Códigos iguais'}</button>
    </> : waiting ? <p role="status">Conectando…</p> : <>
      {output && <>
        <p>{host ? 'Mostre o convite ao convidado. Depois leia a resposta.' : 'Mostre esta resposta ao anfitrião.'} Validade de até 3 minutos. Não compartilhe com terceiros.</p>
        {qr && <img src={qr} alt="QR de conexão" width={320} style={{ maxWidth: '100%' }} />}
        <p>Para transferir manualmente, copie o texto completo.</p>
        <textarea spellCheck={false} aria-label="Código para copiar" readOnly value={output} onFocus={e => e.target.select()} />
      </>}
      {host && !output ? <button className="pl03-primary-btn" disabled={full} onClick={() => void exchange()}>{full ? 'Sala cheia' : 'Convidar amigo'}</button> :
        (host || !output) && <>
          <button className="pl03-secondary-btn" onClick={() => setScan(true)}>Ler QR {host ? 'da resposta' : 'do convite'}</button>
          <textarea spellCheck={false} autoComplete="off" placeholder={host ? 'Cole a resposta' : 'Cole o convite'} maxLength={24000} value={input} onChange={e => setInput(e.target.value)} />
          <button className="pl03-primary-btn" disabled={!input.trim()} onClick={() => void exchange(input.trim())}>Usar código</button>
        </>}
    </>}
    {(code || output || waiting) && <button className="pl03-quiet-btn" onClick={() => current.current?.close()}>Cancelar convite</button>}
    {scan && <LanQrScanner onClose={() => setScan(false)} onScan={value => { setScan(false); void exchange(value) }} />}
  </section>
  if (!snapshot) return <main className="pl03 pl03-entry">
    {fromMinhaGalera && <LanScreenHeader title={host ? 'Criar sala' : 'Entrar em sala'} onBack={exit} />}
    <div className="pl03-entry-inner">
      {!fromMinhaGalera && <button className="pl03-quiet-btn" onClick={exit}>Voltar</button>}
      {(failure || view?.error) && <p role="alert">{failure || view?.error}</p>}
      {!host && !failure && invitation}
    </div>
  </main>
  const action: Room['action'] = (...args) => room.current?.action(...args)
  return <>
    {view.error && (snapshot.roomState.phase === 'playing' || snapshot.roomState.phase === 'results') && <div className="web-room-error" role="alert">
      {view.error} <button onClick={exit}>{host ? 'Fechar sala' : 'Sair'}</button>
    </div>}
    <LobbyRoomView snapshot={snapshot} role={host ? 'host' : 'guest'} playerId={view.playerId}
      busy={view.busy || !!output || !!code || waiting} error={view.error} status="Conectado" webInvite={invitation}
      onBack={exit} onClose={exit} onLeave={exit} onReconnect={exit} onRefreshInvite={() => void exchange()}
      onSelect={gameId => action('SELECT_GAME', { gameId })} onConfigure={config => action('CONFIGURE_GAME', config)}
      onReady={ready => action('READY', { ready })} onStart={() => {
        if (snapshot.roomState.selectedGameId === 'cidade-dorme' && (snapshot.roomState.selectedConfig as { conductionMode?: string })?.conductionMode === 'automatic') armCityAutomaticNarrator()
        return action('START_GAME')
      }}
      onGameAction={() => { }} onGameCommand={(type, payload) => action(type, payload, 'game')} onRoomCommand={action}
      onEnd={() => action('END_GAME')} onBackToLobby={() => action('RETURN_TO_LOBBY')}
      onFinishSession={() => action('FINISH_SESSION')} onRename={name => action('SET_DISPLAY_NAME', { name })}
      onReplay={() => action('REPLAY_GAME')} />
  </>
}
