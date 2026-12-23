import { test, expect } from '@playwright/test'
import { expectMobileFit } from './mobileFit.js'
import { skipIntro } from './helpers.js'

// #346: i mobilen en smal rad med början av berättarens text. Ett tryck visar hela texten.
test('mobilen visar berättarens text som en rad som öppnas vid tryck', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
  await phone.goto(url!)
  const other = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
  await other.goto(url!)
  await expect(tv.getByTestId('players')).toHaveText('2')
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(phone.getByTestId('phase')).toHaveText('Introduktion')
  const strip = phone.getByRole('button', { name: 'Berättaren' })
  await expect(strip).toBeVisible()
  await expect(strip).toHaveAttribute('aria-expanded', 'false')
  await expectMobileFit(phone)
  await strip.click()
  await expect(strip).toHaveAttribute('aria-expanded', 'true')
  await expect(phone.getByText('Välkomna till Tomteland.', { exact: false })).toBeVisible()
  await expectMobileFit(phone)
  await phone.close()
  await other.close()
  await skipIntro(tv)
})
