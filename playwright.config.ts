import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  },
  webServer: [
    { command: 'npm start', url: 'http://127.0.0.1:3000/health' },
    { command: 'npx vite preview web --host 127.0.0.1 --strictPort', url: baseURL }
  ]
})
