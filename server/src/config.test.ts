import { spawnSync } from 'node:child_process'
import { expect, it } from 'vitest'

it.runIf(process.env.TEST_MONGO === '1')('Render startar aldrig med flyktig sessionsdatabas', () => {
  const result = spawnSync(process.execPath, ['server/dist/index.js'], {
    env: { ...process.env, RENDER: 'true', MONGODB_URI: '', SESSION_DB: ':memory:', PORT: '39138' },
    timeout: 3000, encoding: 'utf8'
  })
  expect(result.status).toBe(1)
  expect(result.stderr).toContain('MONGODB_URI')
})
