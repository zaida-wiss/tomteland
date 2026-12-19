import { test, expect, type Page, type Browser } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Designspecens tillgänglighetsregler (docs/design/DESIGN_SYSTEM.md): knappar och bilder har namn, ARIA är giltig,
// formulärfält har etiketter, språk är satt. Kontrast kontrolleras separat när den tecknade stilen (#83) är på plats.
const rules = ['button-name', 'image-alt', 'input-image-alt', 'label', 'aria-allowed-attr', 'aria-required-attr',
  'aria-valid-attr', 'aria-valid-attr-value', 'aria-roles', 'aria-hidden-focus', 'html-has-lang', 'link-name',
  'role-img-alt', 'svg-img-alt', 'duplicate-id-aria', 'select-name']

async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withRules(rules).analyze()
  return result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
}

async function room(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  return phones
}

test('TV och mobil följer tillgänglighetsreglerna i lobby, introduktion och charad', async ({ browser, page: tv }) => {
  const phones = await room(browser, tv)
  expect(await violations(tv), 'TV lobby').toEqual([])
  expect(await violations(phones[0]), 'mobil lobby').toEqual([])
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  expect(await violations(tv), 'TV introduktion').toEqual([])
  expect(await violations(phones[0]), 'mobil introduktion').toEqual([])
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[1].getByRole('button', { name: 'Nästa' }).click()
  expect(await violations(tv), 'TV minispel').toEqual([])
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByLabel('Nedräkning')).toBeVisible()
  expect(await violations(tv), 'TV charad').toEqual([])
  expect(await violations(phones[0]), 'mobil charad').toEqual([])
  await expect(phones[0].getByTestId('charade-prompt')).toBeVisible()
  expect(await violations(phones[0]), 'mobil charad uppdrag').toEqual([])
  for (const phone of phones) await phone.close()
})
