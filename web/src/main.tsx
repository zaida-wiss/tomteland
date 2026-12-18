import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QRCodeSVG } from 'qrcode.react'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, ServerEvents } from '@tomteland/shared'
import './style.css'

const endpoint = import.meta.env.VITE_SOCKET_URL ||
  (location.origin === 'http://127.0.0.1:4173' ? 'http://127.0.0.1:3000' : undefined)
const tv = location.pathname === '/'
const roomId = location.pathname.match(/^\/join\/([^/]+)\/?$/)?.[1]
const storageKey = tv ? 'tomteland:tv' : 'tomteland:mobile'

function deviceToken() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (saved?.until > Date.now() && /^[a-f0-9]{36}$/.test(saved.token)) return String(saved.token)
    localStorage.removeItem(storageKey)
  } catch {
    // A tab can still play with storage disabled.
  }
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

const token = deviceToken()
const socket: Socket<ServerEvents, ClientEvents> = io(endpoint, { autoConnect: false, auth: { token } })

function App() {
  const [invite, setInvite] = useState('')
  const [personal, setPersonal] = useState('')
  const [state, setState] = useState<Parameters<ServerEvents['state']>[0]>()
  const [rejected, setRejected] = useState(false)
  const [replaced, setReplaced] = useState(false)

  useEffect(() => {
    socket.on('connect', () => {
      setRejected(false)
      setReplaced(false)
      if (tv) socket.emit('create')
      else if (roomId) socket.emit('join', roomId)
      else setRejected(true)
    })
    socket.on('room', id => setInvite(new URL('/join/' + id, location.origin).href))
    socket.on('private', setPersonal)
    socket.on('lifetime', remaining => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
        const until = Math.max(saved?.token === token ? saved.until : 0, Date.now() + remaining)
        localStorage.setItem(storageKey, JSON.stringify({ token, until }))
      } catch {
        // Keep the in-memory token for automatic network reconnection.
      }
    })
    socket.on('state', setState)
    socket.on('rejected', () => setRejected(true))
    socket.on('disconnect', reason => {
      setReplaced(reason === 'io server disconnect')
      setState(undefined)
      setInvite('')
      setPersonal('')
    })
    socket.connect()
    return () => {
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [])

  return (
    <main>
      <header>
        <h1>Tomteland</h1>
        <p>{tv ? 'TV • Testa klockan med två mobiler' : 'Mobil • Din privata vy'}</p>
      </header>
      <section>
        {replaced ? (
          <p role="status">En annan flik har tagit över. Ladda om för att återansluta här.</p>
        ) : rejected ? (
          <p role="alert">Det gick inte att ansluta. Kontrollera att det finns plats och skanna koden på TV:n igen.</p>
        ) : !state ? (
          <p role="status">Ansluter till Tomteland …</p>
        ) : (
          <>
            {tv && invite && (
              <div className="invite">
                <h2>Skanna med mobilen</h2>
                <QRCodeSVG value={invite} size={256} marginSize={4}
                  fgColor="#142c50" title="QR-kod för att gå med" />
                <a href={invite} target="_blank" rel="noopener noreferrer">Gå med</a>
              </div>
            )}
            <div className="panel">
              <dl aria-live="polite">
                <div><dt>Mobiler</dt><dd data-testid="players">{state.players}</dd></div>
                <div><dt>Klockslag</dt><dd data-testid="rings">{state.rings}</dd></div>
              </dl>
              {tv ? (
                <button onClick={() => { if (socket.connected) socket.emit('ring') }}>
                  Ring i klockan
                </button>
              ) : (
                <>
                  <h2>Din privata kod</h2>
                  <code data-testid="private">{personal}</code>
                </>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
