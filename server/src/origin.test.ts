import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { expect, it, vi } from 'vitest'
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

// #153: samma publika Socket.IO-handshake som i webbläsaren, med förväxlade miljöer.
it('Render-dev släpper bara in dev även om FRONTEND_ORIGIN pekar på produktion', async () => {
  vi.stubEnv('RENDER', 'true')
  vi.stubEnv('RENDER_EXTERNAL_HOSTNAME', 'tomteland-dev.onrender.com')
  vi.stubEnv('FRONTEND_ORIGIN', 'https://tomteland.vercel.app')
  const { http, io } = createServer()
  try {
    http.listen(0, '127.0.0.1')
    await once(http, 'listening')
    const url = 'http://127.0.0.1:' + (http.address() as AddressInfo).port + '/socket.io/?EIO=4&transport=polling'
    const origin = 'https://tomteland-dev.vercel.app'
    const allowed = await fetch(url, { headers: { origin } })
    expect(allowed.status).toBe(200)
    expect(allowed.headers.get('access-control-allow-origin')).toBe(origin)
    const denied = await fetch(url, { headers: { origin: 'https://tomteland.vercel.app' } })
    expect(denied.status).toBe(403)
    expect(denied.headers.has('access-control-allow-origin')).toBe(false)
  } finally {
    vi.unstubAllEnvs()
    await io.close()
  }
})

// #358: två arbetskataloger kör e2e på egna portar. Den egna webbporten ska godtas, andra okända portar inte.
it('Lokal utvecklingsserver godtar den webbport som e2e-testerna använder', async () => {
  vi.stubEnv('TEST_WEB_PORT', '4999')
  const { http, io } = createServer()
  try {
    http.listen(0, '127.0.0.1')
    await once(http, 'listening')
    const url = 'http://127.0.0.1:' + (http.address() as AddressInfo).port + '/socket.io/?EIO=4&transport=polling'
    const allowed = await fetch(url, { headers: { origin: 'http://127.0.0.1:4999' } })
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://127.0.0.1:4999')
    const denied = await fetch(url, { headers: { origin: 'http://127.0.0.1:4998' } })
    expect(denied.headers.has('access-control-allow-origin')).toBe(false)
  } finally {
    vi.unstubAllEnvs()
    await io.close()
  }
})
