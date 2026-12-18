import { test, expect } from '@playwright/test'

test('TV öppnar Socket.IO direkt mot rätt backend', async ({page, baseURL}) => {
  const backend = baseURL === 'https://tomteland-dev.vercel.app'
    ? 'wss://tomteland-dev.onrender.com'
    : 'ws://127.0.0.1:3000'
  const sockets: string[] = []
  page.on('websocket', socket => sockets.push(new URL(socket.url()).origin))
  await page.goto('/')
  await expect(page.getByRole('link', {name:'Gå med'})).toBeVisible()
  await expect.poll(() => sockets).toContain(backend)
})
