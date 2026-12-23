import { test, expect } from '@playwright/test'
import { API_PORT } from './ports.js'

test('frontend och backend har rätt revision', async ({ request, baseURL }) => {
  const live = process.env.TEST_DEV === '1'
  const expected = live ? process.env.EXPECTED_SHA : 'local'
  if (live) expect(expected).toMatch(/^[a-f0-9]{40}$/)
  const backend = live ? 'https://tomteland-dev.onrender.com' : `http://127.0.0.1:${API_PORT}`
  for (const host of [baseURL, backend]) {
    const response = await request.get(host + '/revision.txt?expected=' + expected)
    expect(response.status(), host).toBe(200)
    expect((await response.text()).trim() === expected, 'Fel revision på ' + host).toBe(true)
  }
})
