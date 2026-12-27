import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

// #1001: en mobil som har hamnat på startsidan ska kunna klicka sig tillbaka, och inte bli TV av misstag.
test('startsidan leder mobilen tillbaka till sin plats i rummet', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = new URL((await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!, tv.url()).href
  const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true })).newPage()
  await joinGame(phone, url, 'Robin')
  await phone.goto(new URL('/', url).href)
  await phone.getByRole('link', { name: 'Tillbaka till spelet' }).click()
  await expect(phone).toHaveURL(url)
  await expect(phone.getByRole('region', { name: 'Din nisse' })).toContainText('Robin')

  // Att göra mobilen till TV kräver ett ja.
  await phone.goto(new URL('/', url).href)
  phone.once('dialog', dialog => void dialog.dismiss())
  await phone.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await expect(phone.getByRole('link', { name: 'Tillbaka till spelet' })).toBeVisible()
  expect(new URL(phone.url()).search).toBe('')
  await phone.context().close()
})
