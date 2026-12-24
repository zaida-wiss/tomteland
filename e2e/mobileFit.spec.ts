import { test, expect, type Locator, type Page } from '@playwright/test'
import { skipIntro } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'
import { finishJoinSteps, joinGame, typeNisseName } from './intro.js'

// Svep med musen, som pekarhändelser: dx < 0 drar åt vänster.
async function swipe(phone: Page, target: Locator, dx: number) {
  const box = (await target.boundingBox())!
  const y = box.y + box.height / 2
  const x = box.x + box.width / 2
  await phone.mouse.move(x, y)
  await phone.mouse.down()
  await phone.mouse.move(x + dx, y, { steps: 8 })
  await phone.mouse.up()
}

for (const viewport of [{ width: 320, height: 568 }, { width: 430, height: 932 }]) {
  test('Anslutning och nisse ryms på mobilen ' + viewport.width, async ({ browser, page: tv }) => {
    const phone = await browser.newPage({ viewport, isMobile: true })
    await phone.goto('/')
    await expect(phone.getByLabel('Spelnummer')).toBeVisible()
    await expectMobileFit(phone)
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    await phone.goto(url!)
    await expectMobileFit(phone)
    await finishJoinSteps(phone)
    await expectMobileFit(phone)
    await phone.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name').click()
    const field = phone.getByLabel('Ditt nissenamn')
    await field.fill('Mjölkmustaschmannen')
    await field.press('Enter')
    await expect(phone.getByText('Mjölkmustaschmannen', { exact: true })).toBeVisible()
    await expectMobileFit(phone)
    await phone.locator('.name-text.nisse-name').click()
    await phone.setViewportSize({ width: viewport.width, height: 300 })
    await expectMobileFit(phone)
    await field.press('Enter')
    await phone.setViewportSize(viewport)
    await phone.getByRole('button', { name: '📷 Ta foto' }).click()
    await expectMobileFit(phone)
    await phone.close()
  })
}

test('Spel, omröstning och privata flikar ryms utan skroll', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  const viewport = { width: 320, height: 568 }
  for (const count of [1, 2, 3]) {
    const phone = await browser.newPage({ viewport, isMobile: true })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [actor, challenger, voter] = phones
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(actor.getByTestId('phase')).toHaveText('Introduktion')
  await expectMobileFit(actor)
  await skipIntro(tv)
  await expect(actor.getByTestId('phase')).toHaveText('Runda 2')
  await expectMobileFit(actor)
  const book = actor.getByRole('button', { name: /Spelbok/ })
  await book.click()
  const notes = actor.getByLabel('Mina anteckningar')
  await notes.fill('Bagaren luktade pepparkaka')
  await actor.setViewportSize({ width: 320, height: 300 })
  await expectMobileFit(actor)
  await actor.setViewportSize(viewport)
  await actor.getByRole('tab', { name: /Misstankar/ }).click()
  await expectMobileFit(actor)
  await actor.getByRole('tab', { name: /Anteckningar/ }).click()
  await expect(notes).toHaveValue('Bagaren luktade pepparkaka')
  await book.click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await actor.getByRole('button', { name: 'Jag är redo' }).click()
  const winner = actor.getByRole('button', { name: /gissade rätt$/ }).first()
  await expect(winner).toBeVisible({ timeout: 10000 })
  await expectMobileFit(actor)
  await winner.click()
  await challenger.getByRole('button', { name: 'Överklaga' }).click()
  await expect(voter.getByText('Stämmer valet?')).toBeVisible()
  await expectMobileFit(voter)
  for (const phone of phones) await phone.close()
})

test('gissning och final ryms på liten mobil efter en intjänad WYR-belöning', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  const option = await tv.getByTestId('wyr-option-0').locator('.wyr-text').innerText()
  for (const phone of phones) {
    const cell = phone.getByRole('button', { name: option, exact: true })
    await cell.click()
    await cell.click()
    await phone.getByRole('button', { name: 'Klar', exact: true }).click()
  }
  await expect(tv.getByTestId('wyr-hits')).toBeVisible()
  tv.on('dialog', dialog => dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  const phone = phones[0]
  // Tre minuter före och efter minispelet (#322). Dialoger godkänns redan ovan.
  const skipWait = () => tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  for (let round = 2; round <= 10; round++) {
    await expect(phone.getByTestId('phase')).toHaveText('Runda ' + round)
    await skipWait()
    for (const screen of phones) await screen.getByRole('button', { name: 'Redo', exact: true }).click()
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    await skipWait()
    await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
    if (round === 7) {
      const guess = phone.getByRole('button', { name: 'Gissa vem som gjorde det' })
      await guess.click()
      const portrait = tv.locator('.player-bar [data-nisse]').first()
      const selectedId = await portrait.getAttribute('data-nisse')
      await phone.getByLabel('Skyldig', { exact: true }).selectOption('1')
      await expect(phone.locator('.gissning-val [data-nisse]')).toHaveAttribute('data-nisse', selectedId!)
      await expectMobileFit(phone)
      await phone.evaluate(() => {
        window.speechSynthesis.speak = utterance => { document.body.dataset.spoken = utterance.text }
      })
      // Svep (#566): ett svep byter bild men väljer inget. Det går tillbaka med ett svep åt andra hållet.
      await phone.getByRole('button', { name: 'Plats', exact: true }).click()
      const swipeChoice = phone.getByRole('group', { name: 'Välj plats' })
      const firstPlace = await swipeChoice.locator('output').innerText()
      const spar = swipeChoice.locator('.bildval-spar')
      await swipe(phone, spar, -150)
      await expect(swipeChoice.locator('output')).not.toHaveText(firstPlace)
      await swipe(phone, spar, 150)
      await expect(swipeChoice.locator('output')).toHaveText(firstPlace)
      await swipeChoice.getByRole('button', { name: 'Tillbaka' }).click()
      await expect(phone.getByRole('button', { name: 'Plats', exact: true })).toBeVisible()
      const places = new Set<string>()
      for (let i = 0; i < 10; i++) {
        await phone.getByRole('button', { name: /^Plats(:|$)/ }).click()
        const choice = phone.getByRole('group', { name: 'Välj plats' })
        if (i) await choice.getByRole('button', { name: 'Nästa' }).click()
        const name = await choice.locator('output').innerText()
        places.add(name)
        await expect(choice.locator('img, svg[role="img"]')).toBeVisible()
        await choice.getByRole('button', { name: 'Lyssna' }).click()
        await expect(phone.locator('body')).toHaveAttribute('data-spoken', name)
        await expectMobileFit(phone)
        await choice.getByRole('button', { name: 'Välj', exact: true }).click()
        // Namnet som läses upp bär både fältet och det synliga ordet (#357).
        await expect(phone.getByRole('button', { name: `Plats: ${name}`, exact: true })).toContainText(name)
      }
      expect(places.size).toBe(10)
      const motive = phone.getByRole('button', { name: /^Motiv(:|$)/ })
      await motive.click()
      const why = phone.getByRole('group', { name: 'Välj motiv' })
      await why.getByRole('button', { name: 'Välj', exact: true }).click()
      const original = await motive.innerText()
      await expect(motive).toHaveAccessibleName(`Motiv: ${original.replace('›', '').trim().split('\n').pop()}`)
      await motive.click()
      await why.getByRole('button', { name: 'Nästa' }).click()
      await why.getByRole('button', { name: 'Lyssna' }).click()
      await expect(phone.locator('body')).toHaveAttribute('data-spoken', await why.locator('output').innerText())
      await why.getByRole('button', { name: 'Tillbaka' }).click()
      // Alla tio motiv (#222): egen bild, samma ord i uppläsningen, och valet ryms på knappen.
      const motives = new Set<string>()
      for (let i = 0; i < 10; i++) {
        await motive.click()
        await why.getByRole('button', { name: 'Nästa' }).click()
        const name = await why.locator('output').innerText()
        motives.add(name)
        await expect(why.getByRole('img', { name, exact: true })).toBeVisible()
        await why.getByRole('button', { name: 'Lyssna' }).click()
        await expect(phone.locator('body')).toHaveAttribute('data-spoken', name)
        await expectMobileFit(phone)
        await why.getByRole('button', { name: 'Välj', exact: true }).click()
        await expect(phone.getByRole('button', { name: `Motiv: ${name}`, exact: true })).toContainText(name)
        await expectMobileFit(phone)
      }
      expect(motives.size).toBe(10)
      await expect(motive).toHaveText(original, { useInnerText: true })
      await expectMobileFit(phone)
      await guess.click()
    }
    for (const screen of phones) await screen.getByRole('button', { name: 'Klar', exact: true }).click()
    await phone.getByRole('button', { name: 'Nästa', exact: true }).click()
  }
  await expect(phone.getByTestId('phase')).toHaveText('Final')
  await expectMobileFit(phone)
  for (const screen of phones) await screen.close()
})

test('Misstankar rymmer fyra långa nissenamn på 320 × 568', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const name of ['Vintermustaschmannen', 'Pepparkaksmästaren', 'Midvintermörkret', 'Mjölkmustaschmannen']) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await typeNisseName(phone, name)
    await expect(phone.getByText(name, { exact: true })).toBeVisible()
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await skipIntro(tv)
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(phones[0].getByRole('button', { name: 'Misstankegrad 5' })).toHaveCount(4)
  await expectMobileFit(phones[0])
  for (const screen of phones) await screen.close()
})
