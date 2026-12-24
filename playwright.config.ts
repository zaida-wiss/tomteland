import { defineConfig } from '@playwright/test'
import { API_PORT, WEB_PORT } from './e2e/ports.js'

const live = process.env.TEST_DEV === '1'
const baseURL = live ? 'https://tomteland-dev.vercel.app' : `http://127.0.0.1:${WEB_PORT}`
export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/samtal-dev.spec.ts', '**/utvecklingsvy.spec.ts'],
  expect: { timeout: live ? 30000 : 5000 },
  timeout: live ? 90000 : 30000,
  use: {
    baseURL,
    // Testerna spelar julcharader på alla minispelsplatser, så att de går likadant varje gång. Gäller även mot dev.
    storageState: { cookies: [{ name: 'tomteland-bara-charader', value: '1', domain: new URL(baseURL).hostname, path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' }], origins: [] },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  },
  webServer: live ? undefined : [
    {
      command: 'npm start',
      url: `http://127.0.0.1:${API_PORT}/health`,
      // Utvecklingsläget låter testerna hoppa till minispel som inte ligger i spelordningen än (#514).
      env: { PORT: String(API_PORT), TEST_WEB_PORT: String(WEB_PORT), TOMTELAND_DEV: '1' }
    },
    { command: `npx vite preview web --host 127.0.0.1 --strictPort --port ${WEB_PORT}`, url: baseURL }
  ]
})
