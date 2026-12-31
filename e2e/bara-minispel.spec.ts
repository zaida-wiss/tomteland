import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers, skipSummary, violations } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { joinGame } from './intro.js'
import { fyll } from './manga.js'

// #816: efter portalen väljs Hela spelet eller Bara minispel. Läge B går från menyn till spelet, resultatlistan och menyn igen.
async function lobby(browser: Browser, tv: Page, count: number) {
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let i = 1; i <= count; i++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, i)
    phones.push(phone)
  }
  return phones
}

const choice = (tv: Page, name: string) => tv.getByRole('button', { name, exact: true })
const tile = (tv: Page, name: string) => tv.locator('.meny').getByRole('button', { name: new RegExp('^' + name.replace('?', '\\?')) })

const GAMES = ['Julcharader', 'Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Reaktionsfoto', 'Säker på det?', 'Bokstavsgröten', 'Rita-gissa', 'Paketet som sprängs', 'Skridskoåkning', 'Skridskolopp']

const TWICE = ['Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Skridskolopp']

test('varje minispel går att starta från menyn och slutar med resultatlistan och menyn', async ({ browser, page: tv }) => {
  test.setTimeout(150000)
  const phones = await lobby(browser, tv, 4)
  await expect(choice(tv, 'Hela spelet')).toBeEnabled()
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'val')
  await choice(tv, 'Bara minispel').click()

  await expect(tv.locator('.meny button')).toHaveCount(12)
  await expect(tv.locator('.meny button:disabled')).toHaveCount(0)
  await expect(tv.getByRole('group', { name: 'Var i spelet' })).toHaveText('Bara minispel')
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'meny')
  for (const phone of phones) {
    await expect(phone.getByRole('status').filter({ hasText: 'väljs på TV:n' })).toBeVisible()
    // Inget mysterium: varken spelbok, gissning, Klar eller Nästa.
    await expect(phone.getByRole('button', { name: /Detektivbok|Spelbok|Gissningar/ })).toHaveCount(0)
    await expect(phone.getByRole('button', { name: /^(Klar|Nästa)$/ })).toHaveCount(0)
  }
  await expectNothingCut(phones[0]!, 'meny, mobil')

  for (const name of GAMES) {
    await test.step(name, async () => {
      await tile(tv, name).click()
      await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
      await expectNothingCut(tv, name + ' förberedelse')
      for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
      tv.once('dialog', dialog => void dialog.accept())
      await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
      await skipSummary(tv)
      // #1288: de turbaserade spelas ett varv till, så att alla får köra två gånger.
      if (TWICE.includes(name)) {
        await expect(tv.getByRole('heading', { name: 'Omgång 2 av 2' })).toBeVisible()
        for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
        tv.once('dialog', dialog => void dialog.accept())
        await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
        await skipSummary(tv)
      }
      await expect(tv.locator('.meny button')).toHaveCount(12)
      await expect(tv.getByRole('region', { name: 'Resultat och poäng' })).toHaveCount(0)
    })
  }

  await tile(tv, 'Would you rather').click()
  // Presenteras först, som alla spel (#1132).
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
  // Under frågan finns bara frågans egen Klar, ingen extra Klar eller Nästa (#1356).
  for (const phone of phones) {
    await expect(phone.locator('.wyr-main')).toBeVisible()
    await expect(phone.getByRole('button', { name: /^(Klar|Nästa)$/ })).toHaveCount(1)
  }
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  await expect(tv.getByRole('region', { name: 'Resultat och poäng' })).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(tv.locator('.meny button')).toHaveCount(12)

  // Ett fel val går att ångra, och valet av läge är låst även när spelet börjar om.
  await tile(tv, 'Gissa tiden').click()
  await tv.getByRole('button', { name: 'Tillbaka till menyn' }).click()
  await expect(tv.locator('.meny button')).toHaveCount(12)
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Börja om spelet' }).click()
  await expect(choice(tv, 'Bara minispel')).toBeVisible()
  await expect(choice(tv, 'Hela spelet')).toHaveCount(0)
  for (const phone of phones) await phone.close()
})

for (const [width, height] of [[1280, 720], [1920, 1080], [960, 540]] as const) {
  test(`menyn ryms med 30 spelare på TV:n, ${width}×${height}`, async ({ page: tv }) => {
    await tv.emulateMedia({ reducedMotion: 'reduce' })
    await tv.goto('/')
    await tv.setViewportSize({ width, height })
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: 30 }, (_, i) => `Nisse ${i + 1}`))
    await choice(tv, 'Bara minispel').click()
    await expect(tv.locator('.meny button')).toHaveCount(12)
    await expectNothingCut(tv, 'meny 30')
    for (const button of await tv.locator('.meny button').all()) await expect(button).toBeInViewport({ ratio: 1 })
    await tile(tv, 'Bokstavsgröten').click()
    await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
    for (const socket of spelare) socket.disconnect()
  })
}

test('med två spelare går Rita-gissa att välja', async ({ browser, page: tv }) => {
  const phones = await lobby(browser, tv, 2)
  await choice(tv, 'Bara minispel').click()
  await expect(tile(tv, 'Rita-gissa')).toBeEnabled()
  await tile(tv, 'Julcharader').click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa över minispelet' })).toBeVisible()
  for (const phone of phones) await phone.close()
})
