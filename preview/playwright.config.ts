import { defineConfig } from '@playwright/test'
import config from '../playwright.config.js'

export default defineConfig({
  ...config,
  use: { ...config.use, baseURL: 'https://tomteland-preview-zw.vercel.app' },
  timeout: 90000,
  expect: { timeout: 30000 },
  testDir: '..',
  testMatch: ['**/preview/live.spec.ts', '**/e2e/room.spec.ts', '**/e2e/reconnect.spec.ts'],
  webServer: undefined
})
