import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

test('startskärmen säger hur man spelar och visar berättaren', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await expect(page.getByText('2–30 spelare · en TV · en mobil var')).toBeVisible()
  const elf = page.getByRole('img', { name: 'Berättaren, en alv' })
  await expect(elf).toBeVisible()
  const beside = (await elf.boundingBox())!
  const start = (await page.locator('main > section').boundingBox())!
  expect(beside.x + beside.width).toBeLessThanOrEqual(start.x)
})

test('spelarpanelen visar bara ansikten och TV:ns val är diskreta', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage()
  await joinGame(phone, url!)
  const players = tv.getByRole('list', { name: 'Spelare' })
  await expect(players.locator('[data-nisse]')).toHaveAttribute('data-view', 'head')
  // Spelbrädet är ett frostat glasband över himlen (#378): samma genomskinliga yta och oskärpa.
  await expect(players).toHaveCSS('background-color', 'rgba(13, 32, 62, 0.46)')
  await expect(players).toHaveCSS('backdrop-filter', 'blur(16px) brightness(0.5)')
  for (const button of await tv.getByRole('group', { name: 'TV:ns val' }).getByRole('button').all()) {
    await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    const box = (await button.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48)
  }
  const elf = tv.getByRole('img', { name: 'Berättaren, en alv' })
  await expect(elf).toHaveAttribute('src', '/alvar/berattare.webp')
  await phone.close()
})
