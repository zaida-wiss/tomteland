import { test, expect } from '@playwright/test'
import { API_PORT } from './ports.js'

test('WebSocket överför TV:ns klocksignal efter uppgradering', async ({ page }) => {
  const origin = process.env.TEST_DEV === '1' ? 'wss://tomteland-dev.onrender.com' : `ws://127.0.0.1:${API_PORT}`
  const frames: string[] = []
  page.on('websocket', socket => {
    if (new URL(socket.url()).origin !== origin) return
    socket.on('framereceived', ({payload}) => frames.push(String(payload)))
    socket.on('framesent', ({payload}) => frames.push(String(payload)))
  })
  await page.goto('/?klocka')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await expect.poll(() => frames).toContain('3probe')
  await expect.poll(() => frames).toContain('5')
  await page.getByRole('button', {name:'Ring i klockan'}).click()
  await expect.poll(() => frames.some(frame => frame.startsWith('42["state",') &&
    JSON.parse(frame.slice(2))[1].rings === 1)).toBe(true)
})
