import { mongoStore } from './store.js'
import { createServer } from './server.js'

const port = Number(process.env.PORT ?? 3000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Ogiltig PORT')
if (process.env.RENDER && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI krävs på Render')
}
const source = process.env.MONGODB_URI
  ? await mongoStore(process.env.MONGODB_URI).catch(() => { throw new Error("Kan inte ansluta till sessionsdatabasen") })
  : process.env.SESSION_DB ?? ".data/sessions.sqlite"
// Utvecklingsläget slås bara på lokalt, aldrig i drift.
const devTools = process.env.TOMTELAND_DEV === '1' && !process.env.RENDER && process.env.NODE_ENV !== 'production'
// Webbläsartesterna spelar julcharader på alla platser, så att de går likadant varje gång.
const minigames = process.env.TOMTELAND_BARA_CHARADER !== '1'
createServer(source, Date.now, { devTools, minigames }).http.listen(port)
