import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import type { RoomSnapshotV2 } from '../persistentProtocol'
import WebLobby from './WebLobby'

const state = vi.hoisted(() => ({ phase: 'results' as RoomSnapshotV2['roomState']['phase'] }))
vi.mock('../lan/lobby/LobbyRoomView', () => ({ LobbyRoomView: () => <div>Room view</div> }))
vi.mock('./room', () => ({
  webRoom: (host: boolean, render: (view: unknown) => void) => {
    if (host) render({ snapshot: { roomState: { members: [], phase: state.phase } },
      playerId: 'host', busy: false, error: 'Conexão encerrada.' })
    return { close: vi.fn(), action: vi.fn() }
  },
}))

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it.each(['playing', 'results'] as const)('shows disconnection with an exit in %s', phase => {
  state.phase = phase
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('RTCPeerConnection', class {})
  render(<MemoryRouter><WebLobby initialMode="create" /></MemoryRouter>)
  expect(screen.getByRole('alert')).toHaveTextContent('Conexão encerrada.')
  expect(screen.getByRole('button', { name: 'Fechar sala' })).toBeEnabled()
})

it('returns to Minha Galera using the native entry header when opened from the group', () => {
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('RTCPeerConnection', class {})
  render(<MemoryRouter initialEntries={[{ pathname: '/__lan-lobby-v2/entrar', state: { fromMinhaGalera: true } }]}>
    <Routes>
      <Route path="/__lan-lobby-v2/entrar" element={<WebLobby initialMode="join" />} />
      <Route path="/players" element={<h1>Minha Galera</h1>} />
    </Routes>
  </MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Entrar em sala' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Ler QR do convite' })).toBeEnabled()
  fireEvent.click(screen.getByRole('button', { name: 'Voltar para Minha Galera' }))
  expect(screen.getByRole('heading', { name: 'Minha Galera' })).toBeVisible()
})
