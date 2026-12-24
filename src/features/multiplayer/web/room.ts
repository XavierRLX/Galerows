import { AuthoritativeRoomRuntimeV2, RoomLifecycleAdapter, RoomCoordinatorV2 } from '../persistentRoom'
import { ClientReplicaV2 } from '../persistentReplica'
import { impostorLanGame } from '../impostorLanGame'
import { cidadeDormeLanGame } from '../cidadeDormeLanGame'
import { pistaUnicaLanGame } from '../pistaUnicaLanGame'
import { decodePersistentLanFrame, encodePersistentLanFrame } from '../lan/lanPersistentWire'
import type { RoomCommandV2, RoomSnapshotV2 } from '../persistentProtocol'
import { connection } from './connection'
import { nonce } from './admission'
import { check } from './qr'

type Peer = ReturnType<typeof connection>
type View = { snapshot?: RoomSnapshotV2, playerId: string, busy: boolean, error: string }

export function webRoom(host: boolean, render: (view: View) => void, compare: (code: string) => void) {
  let roomId: string = host ? crypto.randomUUID() : ''
  let playerId: string = host ? crypto.randomUUID() : ''
  const local = crypto.randomUUID()
  const coordinator = host ? new RoomCoordinatorV2(new AuthoritativeRoomRuntimeV2({
    roomId, hostPlayerId: playerId, hostConnectionId: local,
    adapter: new RoomLifecycleAdapter([pistaUnicaLanGame, impostorLanGame, cidadeDormeLanGame])
  })) : undefined
  let replica: ClientReplicaV2 | undefined
  let pending: Peer | undefined
  let closed = false, error = '', commandId = ''
  let deadline: number | undefined
  let admission: number | undefined
  const peers = new Map<string, { peer: Peer, id: string }>()
  function update() {
    if (!closed) render({ snapshot: replica?.getState(), playerId, busy: Boolean(commandId), error })
  }
  function apply(snapshot: RoomSnapshotV2) {
    check(snapshot.roomId === roomId && snapshot.roomState.members.some(m => m.playerId === playerId && m.role === (host ? 'host' : 'guest')))
    if (replica) check(replica.applySnapshot(snapshot) === 'applied')
    else replica = new ClientReplicaV2(roomId, snapshot)
    update()
  }
  // Full per-connection projections also carry the new sequence after a rejection.
  function publish() {
    if (!coordinator || closed) return
    const runtime = coordinator.runtime
    const own = runtime.snapshotFor(playerId, local)
    check(own.ok)
    apply(own.snapshot)
    for (const [key, { peer, id }] of peers) {
      const result = runtime.snapshotFor(id, key)
      check(result.ok)
      peer.send(encodePersistentLanFrame({ kind: 'snapshotV2', protocolVersion: 2, snapshot: result.snapshot }))
    }
  }
  function finish(accepted: boolean) {
    window.clearTimeout(deadline)
    commandId = ''
    error = accepted ? '' : 'Ação recusada pela sala. Confira a etapa atual.'
    update()
  }
  function execute(command: RoomCommandV2, key: string) {
    return coordinator!.runExclusive(runtime => {
      const remote = peers.get(key)
      if (closed) return
      check(key === local || remote?.id === command.playerId)
      const { result } = runtime.processCommand(command, key)
      publish()
      if (remote) remote.peer.send(encodePersistentLanFrame({ kind: 'commandResultV2', protocolVersion: 2, result }))
      else finish(result.status === 'accepted')
    })
  }
  function connect() {
    check(!closed && !pending && peers.size < (host ? 5 : 1))
    const key = crypto.randomUUID()
    error = ''
    const peer = connection(host ? 'host' : 'guest', {
      compare,
      active() {
        if (!coordinator) { admission = window.setTimeout(peer.close, 8000); return }
        void coordinator.runExclusive(runtime => {
          check(!closed && pending === peer)
          const joined = runtime.joinGuest(key)
          check(joined.ok)
          pending = undefined
          peers.set(key, { peer, id: joined.playerId })
          peer.send(encodePersistentLanFrame({ kind: 'admissionConfirmedV2', protocolVersion: 2, roomId, playerId: joined.playerId, admissionId: nonce() }))
          publish()
          compare('')
        }).catch(() => peer.close())
      },
      async receive(raw) {
        const decoded = decodePersistentLanFrame(raw)
        check(decoded.ok)
        const f = decoded.frame
        if (host) {
          check(f.kind === 'commandV2' && peers.get(key)?.id === f.command.playerId)
          await execute(f.command, key)
        } else if (f.kind === 'admissionConfirmedV2') {
          check(!playerId && pending === peer)
          playerId = f.playerId
          roomId = f.roomId
        } else if (f.kind === 'snapshotV2') {
          check(playerId)
          window.clearTimeout(admission)
          apply(f.snapshot)
          if (pending) {
            pending = undefined
            peers.set(key, { peer, id: playerId })
            compare('')
          }
        } else {
          check(f.kind === 'commandResultV2' && commandId && f.result.commandId === commandId && f.result.roomId === roomId)
          finish(f.result.status === 'accepted')
        }
      },
      close(reason) {
        window.clearTimeout(admission)
        if (closed) return
        const member = peers.get(key)
        peers.delete(key)
        if (pending === peer) { pending = undefined; compare('') }
        error = reason === 'limit' ? 'Limite de mensagens excedido. Entre com novo convite.' : member ? 'Conexão encerrada. Use um novo convite. Se a rodada parar, crie outra sala.' : 'Convite cancelado, inválido ou vencido. Gere outro.'
        if (!host) {
          window.clearTimeout(deadline)
          replica = undefined
          commandId = playerId = roomId = ''
        }
        update()
        if (member && coordinator) void coordinator.runExclusive(runtime => {
          if (!runtime.leaveGuest(member.id, key).ok) close()
          else publish()
        })
      }
    })
    pending = peer
    update()
    return peer
  }
  function close() {
    closed = true
    window.clearTimeout(admission)
    window.clearTimeout(deadline)
    pending?.close()
    for (const { peer } of peers.values()) peer.close()
    peers.clear()
    replica = undefined
  }
  function action(type: string, payload: unknown = null, scope: 'game' | 'room' = 'room') {
    if (closed || commandId || !replica) return
    const s = replica.getState()
    commandId = crypto.randomUUID()
    const command: RoomCommandV2 = {
      protocolVersion: 2, roomId, playerId, commandId, type, payload, scope, clientSeq: s.nextClientSeq,
      ...(scope === 'game' ? { gameSessionId: s.roomState.currentGameSessionId! } : {})
    }
    error = ''
    update()
    if (host) return execute(command, local)
    const peer = peers.values().next().value!.peer
    deadline = window.setTimeout(peer.close, 8000)
    try { peer.send(encodePersistentLanFrame({ kind: 'commandV2', protocolVersion: 2, command })) }
    catch { finish(false) }
  }
  publish()
  return { connect, action, close }
}
