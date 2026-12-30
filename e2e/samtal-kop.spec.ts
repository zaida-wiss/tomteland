import { test, expect } from '@playwright/test'
import { violations, expectPlayers, skipSummary } from './helpers.js'
import { jump } from './hopp.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'
import { fakeCallAudio, playedClips } from './samtalsljud.js'

// #217: köp i detektivläget på en liten mobil. Bara köparen får samtalet, och allt ryms utan skroll.
test('köparen ser priset, väljer en bybo, avvisas, rings upp och får ledtråden', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await fakeCallAudio(phone)
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [buyer, other] = phones
  await jump(tv, 'call')

  const shop = buyer.getByRole('button', { name: 'Köp ett samtal · 50 tomtepengar' })
  await expectMobileFit(buyer)
  await shop.click()
  const villagers = buyer.getByRole('group', { name: 'Bybor' }).getByRole('button')
  await expect(villagers).toHaveCount(30)
  await villagers.nth(7).click()
  const ring = buyer.getByRole('button', { name: /^Ring / })
  await expect(ring).toBeInViewport()
  expect(await violations(buyer)).toEqual([])
  await ring.dblclick()
  // Ett anonymt tips kan ha hunnit ringa före köpet, och räknas inte.
  const before = (await playedClips(buyer)).length
  const spoken = async () => (await playedClips(buyer)).slice(before)

  await expect(buyer.getByText('Jag är upptagen, kan jag ringa upp om en stund?')).toBeVisible()
  await expectMobileFit(buyer)
  await buyer.getByRole('button', { name: 'Svara' }).click({ timeout: 12000 })
  await expect(buyer.getByText(/^Psst/)).toBeVisible({ timeout: 6000 })
  await expectMobileFit(buyer)
  // #904: vilken ledtråd och allergi det blir lottas, så prova också det längsta som kan stå där (clues.test.ts: 220 tecken).
  const spoke = await buyer.locator('.anonymous-call-message').allInnerTexts()
  await buyer.evaluate(() => {
    const lines = document.querySelectorAll('.anonymous-call-message')
    const allergy = document.createElement('p')
    allergy.className = 'anonymous-call-message extra'
    allergy.textContent = 'Jag tål inte pälsdjur, inte ens renar.'
    lines[0]!.after(allergy)
    lines[lines.length - 1]!.append(' Skymning somnade i soffan bredvid sin syster, mitt i sina funderingar. Det var inte Skymning.'.repeat(3).slice(0, 225 - lines[lines.length - 1]!.textContent!.length))
  })
  await expectMobileFit(buyer)
  // #1321: bredare typsnitt (som på byggservern) ger fler rader. Det ska rymmas ändå, i en enda spalt.
  const wider = await buyer.addStyleTag({ content: '.call-sheet { letter-spacing: .05em }' })
  await expectMobileFit(buyer)
  await wider.evaluate(style => (style as HTMLStyleElement).remove())
  await buyer.evaluate(texts => {
    document.querySelector('.anonymous-call-message.extra')!.remove()
    document.querySelectorAll('.anonymous-call-message').forEach((line, i) => { line.textContent = texts[i]! })
  }, spoke)
  expect(await violations(buyer)).toEqual([])
  // #1224: hälsningen hörs direkt och ledtråden när den kommer. Ljudknappen läser upp allt igen.
  // #1148: en nisse med allergi säger den efter hälsningen. Vem som har en lottas, så raden på skärmen avgör.
  const allergisk = await buyer.getByText(/^Jag tål inte/).count() > 0
  const klipp = (clip: string) => expect.stringMatching(new RegExp(`^/audio/${clip}\\.mp3 play-and-record$`))
  const rost = ['samtal-lyft', 'samtal-hej-N\\d\\d', ...allergisk ? ['samtal-allergi-[a-z]+'] : [], 'ledtrad-psst'].map(klipp)
  // Sedan en mening i taget. Testet väntar inte ut alla, bara att den första kommer.
  await expect.poll(async () => (await spoken()).slice(0, rost.length)).toEqual(rost)
  await buyer.getByRole('button', { name: 'Läs upp' }).click()
  await expect.poll(async () => (await spoken()).filter(clip => clip.includes('ledtrad-psst')).length).toBe(2)
  await expect(other.getByRole('dialog')).toHaveCount(0)
  await expect(other.getByText(/Psst|Jag är upptagen/)).toHaveCount(0)
  await buyer.getByRole('button', { name: 'Lägg på' }).click()
  await expect(buyer.getByText(/^Psst/)).toHaveCount(0)
  // Ägaren 2026-12-30 (#1325): man kan köpa fler än ett samtal.
  await expect(shop).toBeVisible()
  await expectMobileFit(buyer)
  expect(await violations(buyer)).toEqual([])
  for (const phone of phones) await phone.close()
})

// Efter minispelet ligger resultatet också på skärmen. Utan pengar är knappen avstängd och saldot står under.
test('för lågt saldo stoppar köpet, och efter minispelet ryms allt utan skroll', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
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
  await jump(tv, 'charades-result')
  // Köpen öppnar efter utfallet och resultatlistan (#760).
  await skipSummary(tv)
  for (const phone of phones) {
    await expect(phone.getByRole('button', { name: /Köp ett samtal/ })).toBeDisabled()
    // Ägaren 2026-12-28: saldot står bara högst upp.
    await expect(phone.getByText('Du har inte råd.')).toBeVisible()
    await expect(phone.getByRole('img', { name: '0 tomtepengar' }).first()).toBeVisible()
    await expectMobileFit(phone)
  }
  await phones[0].screenshot({ path: process.env.SHOT ?? 'test-results/samtal-efter.png' })
  for (const phone of phones) await phone.close()
})

// #219: köpt uppdrag blir en symbol i uppdragslådan, bara hos köparen, och finns kvar efter omladdning.
test('ett köpt uppdrag läggs i lådan, syns aldrig på TV:n och finns kvar efter omladdning', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [buyer, other] = phones
  await jump(tv, 'call')

  const buy = buyer.getByRole('button', { name: 'Köp ett uppdrag · 50 tomtepengar' })
  await expectMobileFit(buyer)
  expect(await violations(buyer)).toEqual([])
  await buy.dblclick()
  await expect(buy).toHaveCount(0)
  await expect(buyer.getByRole('button', { name: /Köp ett samtal/ })).toHaveCount(0)

  const symbol = buyer.getByRole('button', { name: 'Starta uppdrag 1' })
  await buyer.getByRole('button', { name: 'Dina uppdrag' }).click()
  await expect(symbol).toBeVisible()
  await expect(buyer.getByRole('button', { name: /^Starta uppdrag/ })).toHaveCount(1)
  await buyer.reload()
  await buyer.getByRole('button', { name: 'Dina uppdrag' }).click()
  await expect(symbol).toBeVisible()

  await other.getByRole('button', { name: 'Dina uppdrag' }).click()
  await expect(other.getByRole('button', { name: /^Starta uppdrag/ })).toHaveCount(0)
  await expect(tv.getByText(/Starta uppdrag|Dina uppdrag/)).toHaveCount(0)
  await expect(tv.getByRole('button', { name: /uppdrag/i })).toHaveCount(0)
  for (const phone of phones) await phone.close()
})
