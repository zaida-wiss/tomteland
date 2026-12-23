import { defineConfig } from '@playwright/test'

// Fitmätning för samtalsskärmen (#323) mot utvecklingsservern, där ?samtal finns.
export default defineConfig({
  testDir: './e2e',
  testMatch: ['samtal-dev.spec.ts', 'utvecklingsvy.spec.ts'],
  use: { baseURL: 'http://127.0.0.1:5199', launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
  webServer: { command: 'npx vite web --host 127.0.0.1 --strictPort --port 5199', url: 'http://127.0.0.1:5199' }
})
