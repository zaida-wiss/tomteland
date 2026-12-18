import { createServer } from './server.js'

const port = Number(process.env.PORT ?? 3000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Ogiltig PORT')
createServer(process.env.SESSION_DB ?? '.data/sessions.sqlite').http.listen(port)
