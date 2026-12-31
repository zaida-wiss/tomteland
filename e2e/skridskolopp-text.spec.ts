import { test, expect, type Page } from '@playwright/test'
import { expectPlayers, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { drawnSway } from './ritad-gungning.js'

// #1380: texten före start står på frostat glas (#585) och ligger inte över nissen.
test.use({ launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } })
const shots = process.env.BILDER

test('nedräkningen i skridskoloppet: all text på glas, och ingen text över nissen', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let i = 1; i <= 2; i++) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage()
    await drawnSway(phone)
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  await tv.locator('.meny').getByRole('button', { name: /^Skridskolopp/ }).click()
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  const ready = async () => { for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click() }
  await ready()
  await expect(tv.getByRole('heading', { name: 'Ställ in mobilerna' })).toBeVisible()
  for (const phone of phones) {
    await phone.getByRole('button', { name: 'Styr med knappar' }).click()
    await phone.getByRole('button', { name: 'Ja, styr med knappar' }).click()
  }
  await ready()

  await expect(tv.getByText(/Start om/)).toBeVisible()
  await expect.poll(() => tv.locator('img').evaluateAll(all => all.filter(i => !(i as HTMLImageElement).naturalWidth).length)).toBe(0)
  // Sist när den stora siffran räknar ned, under de fem sista sekunderna.
  for (const size of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 1280, height: 720, siffra: true }]) {
    await tv.setViewportSize(size)
    if ('siffra' in size) await expect(tv.locator('.skridsko-nedrakning')).toBeVisible({ timeout: 10000 })
    if (shots) { await tv.waitForTimeout(500); await tv.screenshot({ path: `${shots}/1380-tv-${size.width}${'siffra' in size ? '-siffra' : ''}.png` }) }
    // Storleken räknas om efter ändringen, så mätningen får försöka igen.
    await expect(async () => {
      const fel = await tv.locator('.skridsko.lopp').evaluate(vy => {
        const nissar = [...vy.querySelectorAll('.skridsko-banor li, .skridsko-banor .skridsko-namn')].map(n => n.getBoundingClientRect())
        return [...vy.querySelectorAll('h2, .skridsko-lage, .skridsko-forklaring, .skridsko-nedrakning')].flatMap(text => {
          let platta: Element | null = text
          while (platta && platta !== vy && getComputedStyle(platta).backdropFilter === 'none') platta = platta.parentElement
          if (!platta || platta === vy) return ['utan glas: ' + text.textContent]
          const t = platta.getBoundingClientRect()
          return nissar.some(n => t.left < n.right && n.left < t.right && t.top < n.bottom && n.top < t.bottom) ? ['över nissen: ' + text.textContent] : []
        })
      })
      expect(fel).toEqual([])
    }).toPass({ timeout: 3000 })
    await expectNothingCut(tv, `lopp nedräkning ${size.width}`)
  }
  expect(await violations(tv)).toEqual([])
  for (const phone of phones) await phone.context().close()
})
