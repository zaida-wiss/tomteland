import type { Socket } from 'socket.io-client'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'

// Kopplar TV:n till utvecklingsvyn (web/dev). Anropas bara i lokal utveckling.
export function devBridge(room: string, socket: Socket<ServerEvents, ClientEvents>) {
  if (window.parent === window) return
  window.parent.postMessage({ tomtelandRoom: room }, location.origin)
  // Spelordningen följer med varje ny vy, till platshållarna (#843).
  socket.on('game', () => socket.emit('devOrder', order => window.parent.postMessage({ tomtelandOrder: order }, location.origin)))
  window.onmessage = event => {
    if (event.source !== window.parent || event.origin !== location.origin) return
    const place = event.data?.tomtelandJump
    const step = event.data?.tomtelandStep
    // Ett utelämnat steg skickas inte alls: socket.io gör om undefined till null.
    if (place) socket.emit('devJump', place, ...step ? [step] as const : [])
  }
}
