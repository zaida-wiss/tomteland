import { test, expect } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// Ballongtävlingen (#525, #526): material, regler och säkerhet på TV:n, sedan samma tidtagning som Sorteringskampen.
test('TV:n visar material och säkerhet, och var och en stoppar sin egen tid', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  // Förberedelsen är en minut och nedräkningen tio sekunder.
  test.setTimeout(150000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first] = phones
  const stop = first.getByRole('button', { name: 'Stopp', exact: true })
  // TV:n hämtar och läser upp klippet av sig själv (#1407).
  const sound = tv.waitForResponse(response => response.url().endsWith('/audio/berattare-ballong.mp3'))
  await jump(tv, 'balloons')
  expect((await sound).ok()).toBe(true)

  await expect(tv.getByRole('heading', { name: 'Ballongtävlingen' })).toBeVisible()
  await expect(tv.getByText('4 ballonger och 20 muggar')).toBeVisible()
  await expect(tv.getByText('Plocka bort trasiga ballonger direkt.')).toBeVisible()
  await expect(tv.getByRole('button', { name: 'Läs upp', exact: true })).toBeVisible()
  await expect(stop).toBeDisabled()
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    await tv.setViewportSize(size)
    await expectNothingCut(tv, `TV förberedelse ${size.width}`)
  }

  // Hoppet laddade om TV:n, så webbläsaren väntar på ett första tryck. Ett tryck på ljudknappen spelar klippet, och stoppar det inte.
  await tv.getByRole('button', { name: 'Läs upp', exact: true }).click()
  await expect(tv.getByRole('button', { name: 'Stoppa uppläsning' })).toBeVisible()

  await expect(stop).toBeEnabled({ timeout: 80000 })
  await expect(tv.getByRole('button', { name: 'Stoppa uppläsning' })).toHaveCount(0)
  await stop.click()
  await expect(first.getByRole('status').filter({ hasText: 'Du har stoppat' })).toBeVisible()
  await expect(tv.getByRole('list', { name: 'Tider' }).locator('li').filter({ hasText: /\d:\d\d,\d/ })).toHaveCount(1)
  await expectNothingCut(tv, 'TV tävling')
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
})
