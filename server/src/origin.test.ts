import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { expect, it } from 'vitest'
import { createServer } from './server.js'

it('Socket.IO tillåter Vercel och nekar snarlika domäner', async () => {
  const { http, io } = createServer()
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  try {
    const url = 'http://127.0.0.1:' + (http.address() as AddressInfo).port + '/socket.io/?EIO=4&transport=polling'
    const origin = 'https://tomteland-dev.vercel.app'
    const allowed = await fetch(url, { headers: { origin } })
    expect(allowed.status).toBe(200)
    expect(allowed.headers.get('access-control-allow-origin')).toBe(origin)
    const denied = await fetch(url, { headers: { origin: origin + '.example.org' } })
    expect(denied.status).toBe(403)
    expect(denied.headers.has('access-control-allow-origin')).toBe(false)
  } finally {
    await io.close()
  }
})
