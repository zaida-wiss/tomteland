import { test, expect, type Browser, type Page } from '@playwright/test'
import { giveMissions } from './uppdrag.js'
import { violations } from './helpers.js'
import { cutText } from './inget-kapas.js'
import { joinGame } from './intro.js'

// #496: köpta uppdrag ligger i en låda längst ner till höger, och ett ostartat uppdrag är bara en symbol.
async function start(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const context = () => browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })
  const phone = await (await context()).newPage()
  await giveMissions(phone, [{ id: 'm1' }, { id: 'm2' }, { id: 'm3', text: 'Säg pepparkaka tre gånger.', clip: 'uppdrag-3' }])
  await joinGame(phone, url!)
  await expect(tv.getByTestId('players')).toHaveText('1')
  await joinGame(await (await context()).newPage(), url!)
  await expect(tv.getByTestId('players')).toHaveText('2')
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  return phone
}

test('uppdragslådan ligger till höger, visar ostartade uppdrag som symboler och följer reglerna', async ({ browser, page: tv }) => {
  const phone = await start(browser, tv)
  const tab = phone.getByRole('button', { name: 'Dina uppdrag' })
  const drawer = phone.getByRole('region', { name: 'Dina uppdrag' })
  await expect(drawer).toBeHidden()

  // Handtaget sitter i högra marginalen, medan fördelarnas sitter till vänster.
  const box = (await tab.boundingBox())!
  expect(box.x + box.width).toBeCloseTo(320, 0)
  const flik = (await phone.getByRole('button', { name: 'Dina fördelar' }).boundingBox())!
  expect(flik.x).toBeCloseTo(0, 0)

  await tab.click()
  await expect(tab).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer.getByRole('button', { name: 'Starta uppdrag 1' })).toBeVisible()
  await expect(drawer.getByRole('button', { name: 'Starta uppdrag 2' })).toBeVisible()
  await expect(drawer).toContainText('Säg pepparkaka tre gånger.')
  await expect(drawer).toContainText('Gör det inför någon annan')
  await expect(drawer.getByRole('button', { name: 'Läs upp' })).toBeVisible()
  expect((await drawer.boundingBox())!.width).toBeCloseTo(320, 0)
  expect(await violations(phone), 'mobil med uppdragslådan öppen').toEqual([])
  expect(await cutText(phone)).toEqual([])

  // Det andra handtaget går att nå även när en låda är utdragen.
  const other = phone.getByRole('button', { name: 'Dina fördelar' })
  await other.click()
  await expect(other).toHaveAttribute('aria-expanded', 'true')
})
