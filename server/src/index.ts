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
createServer(source).http.listen(port)
