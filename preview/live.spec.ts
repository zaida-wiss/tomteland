import { test, expect } from '@playwright/test'

const frontend = 'https://tomteland-preview-zw.vercel.app'
const backend = 'https://tomteland-preview-zw.onrender.com'

test('förhandsmiljön kör PR-versionen över HTTPS och uppgraderar till WebSocket', async ({ request, page, baseURL }) => {
  expect(baseURL).toBe(frontend)
  const sha = process.env.EXPECTED_SHA
  expect(sha).toMatch(/^[a-f0-9]{40}$/)
  for (const host of [frontend, backend]) {
    const response = await request.get(host + '/revision.txt?expected=' + sha)
    expect(response.status(), host).toBe(200)
    expect((await response.text()).trim(), host).toBe(sha)
  }
  const frames: string[] = []
  page.on('websocket', socket => {
    if (new URL(socket.url()).origin !== backend.replace('https:', 'wss:')) return
    socket.on('framereceived', ({payload}) => frames.push(String(payload)))
    socket.on('framesent', ({payload}) => frames.push(String(payload)))
  })
  await page.goto('/')
  await expect.poll(() => frames).toContain('3probe')
  await expect.poll(() => frames).toContain('5')
  await page.getByRole('button', {name:'Ring i klockan'}).click()
  await expect.poll(() => frames.some(frame => frame.startsWith('42["state",') &&
    JSON.parse(frame.slice(2))[1].rings === 1)).toBe(true)
})
