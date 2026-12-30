import { test, expect } from '@playwright/test'
import { skipIntro, expectPlayers, skipWyr } from './helpers.js'
import { expectMobileFit } from './mobileFit.js'
import { finishJoinSteps, joinGame, pickNisse, miniLobby, typeNisseName } from './intro.js'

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
    await pickNisse(phone, 'Kardemumma')
    await expectMobileFit(phone)
    // Andra plattformar ritar texten några pixlar högre (Linux i CI: 11). Det måste finnas utrymme för det.
    const taller = await phone.addStyleTag({ content: '.own .nisse-line { padding-bottom: 12px }' })
    await expectMobileFit(phone)
    await taller.evaluate(element => (element as Element).remove())
    // #1161: också det riktiga namnet går att skriva med tangentbordet framme.
    await phone.locator('.own strong .name-text').click()
    await phone.setViewportSize({ width: viewport.width, height: 300 })
    await expect(phone.getByLabel('Ditt namn', { exact: true })).toBeInViewport()
    await expectMobileFit(phone)
    await phone.getByLabel('Ditt namn', { exact: true }).press('Enter')
    await phone.setViewportSize(viewport)
    // Eget nissenamn går bara i Bara minispel (beslut 2026-12-28), så det tangentbordet prövas där.
    const friend = await browser.newPage({ viewport, isMobile: true })
    await joinGame(friend, url!)
    await expectPlayers(tv, 2)
    await miniLobby(tv)
    await typeNisseName(phone, 'Mjölkmustaschmannen')
    await expect(phone.getByText('Mjölkmustaschmannen', { exact: true })).toBeVisible()
    await expectMobileFit(phone)
    const field = phone.getByLabel('Ditt nissenamn')
    await phone.locator('.name-text.nisse-name').click()
    await phone.setViewportSize({ width: viewport.width, height: 300 })
    await expectMobileFit(phone)
    await field.press('Enter')
    await phone.setViewportSize(viewport)
    await phone.getByRole('button', { name: '📷 Ta foto' }).click()
    await expectMobileFit(phone)
    await phone.close()
    await friend.close()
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
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [actor, challenger, voter] = phones
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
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
  await expect(notes).toHaveValue('• Bagaren luktade pepparkaka')
  await book.click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // Rundans Redo står kvar tills servern har svarat. Skådespelarens egen kommer efter den (#1247).
  await expect(actor.getByText('Se till att bara du ser skärmen.')).toBeVisible()
  await actor.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(actor.getByTestId('charade-prompt')).toBeVisible()
  await expectMobileFit(actor)
  // Gissarens bildkort (#906): rutnätet får skrollas, men sidan ryms.
  const cards = challenger.locator('.kort-rutnat .kort')
  await expect(cards).toHaveCount(20, { timeout: 20000 })
  await expectMobileFit(challenger)
  const phrase = await actor.getByTestId('charade-prompt').innerText()
  await voter.locator(`.kort-rutnat .kort:not([aria-label="${phrase}"])`).first().click()
  await expect(voter.getByText(/Fel svar/)).toBeVisible()
  await expectMobileFit(voter)
  for (const phone of phones) await phone.close()
})

test('gissning och final ryms på liten mobil efter en intjänad WYR-belöning', async ({ browser, page: tv }) => {
  // Alla rundor och alla listval tar drygt en minut även utan belastning (#1028).
  test.setTimeout(test.info().timeout * 6)
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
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
  await skipWyr(tv)
  tv.on('dialog', dialog => dialog.accept())
  const phone = phones[0]
  // Tre minuter efter minispelet (#322). Dialoger godkänns redan ovan.
  const skipWait = () => tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  for (let round = 2; round <= 10; round++) {
    await expect(phone.getByTestId('phase')).toHaveText('Runda ' + round)
    for (const screen of phones) await screen.getByRole('button', { name: 'Redo', exact: true }).click()
    await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
    // Utfallet och resultatlistan (#760).
    await tv.getByRole('button', { name: 'Hoppa vidare' }).click()
    await expect(tv.locator('.resultat')).toBeVisible()
    await expectMobileFit(phone)
    await tv.getByRole('button', { name: 'Hoppa vidare' }).click()
    await skipWait()
    // Nisseauktionen efter minispelet, utom det sista (#491). Dialogen godkänns redan ovan.
    if (round < 10) await tv.getByRole('button', { name: 'Hoppa över auktionen' }).click()
    await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
    if (round === 7) {
      const guess = phone.getByRole('button', { name: /^Gissningar/ })
      await guess.click()
      const portrait = tv.locator('.player-bar [data-nisse]').first()
      const selectedId = await portrait.getAttribute('data-nisse')
      await phone.getByRole('button', { name: 'Misstänkt', exact: true }).click()
      // Alla 30 nissar står i listan (#1217); välj den som den första spelaren spelar.
      const culprits = phone.getByRole('group', { name: 'Välj misstänkt' }).locator('.valslista-rad')
      await expect(culprits).toHaveCount(30)
      await culprits.filter({ has: phone.locator(`[data-nisse="${selectedId}"]`) }).click()
      await expect(phone.locator('.gissning-val [data-nisse]')).toHaveAttribute('data-nisse', selectedId!)
      await expectMobileFit(phone)
      // Beslut 2026-12-24 (#684): platser är en lista som scrollas neråt, utan svep. Ett tryck väljer och stänger listan.
      const places = new Set<string>()
      for (let i = 0; i < 10; i++) {
        await phone.getByRole('button', { name: /^Plats(:|$)/ }).click()
        const choice = phone.getByRole('group', { name: 'Välj plats' })
        const row = choice.locator('.valslista-rad').nth(i)
        const name = await row.locator('.valslista-namn').innerText()
        places.add(name)
        await expect(row.locator('.valslista-bild > *')).toBeVisible()
        await expect(choice.getByRole('button', { name: `Lyssna på ${name}`, exact: true })).toBeVisible()
        await expectMobileFit(phone)
        await row.click()
        await expect(phone.getByRole('button', { name: `Plats: ${name}`, exact: true })).toBeVisible()
      }
      expect(places.size).toBe(10)
      // Alla tio motiv (#222) i samma lista (#684): egen bild, samma ord i uppläsningen, och valet ryms på knappen.
      await phone.evaluate(() => { window.speechSynthesis.speak = message => { document.body.dataset.spoken = message.text } })
      const motives = new Set<string>()
      for (let i = 0; i < 10; i++) {
        await phone.getByRole('button', { name: /^Motiv(:|$)/ }).click()
        const why = phone.getByRole('group', { name: 'Välj motiv' })
        await expect(why.locator('.valslista-rad')).toHaveCount(10)
        const row = why.locator('.valslista-rad').nth(i)
        const name = await row.locator('.valslista-namn').innerText()
        motives.add(name)
        await expect(row.locator('.valslista-bild > *')).toHaveAttribute('aria-label', name)
        await why.getByRole('button', { name: `Lyssna på ${name}`, exact: true }).click()
        await expect(phone.locator('body')).toHaveAttribute('data-spoken', name)
        await expectMobileFit(phone)
        await row.click()
        // Namnet som läses upp bär både fältet och det synliga ordet (#357).
        await expect(phone.getByRole('button', { name: `Motiv: ${name}`, exact: true })).toContainText(name)
        await expectMobileFit(phone)
      }
      expect(motives.size).toBe(10)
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
  for (const name of ['Kardemumma', 'Skymning', 'Stjärna', 'Saffran']) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await pickNisse(phone, name)
    await expect(phone.getByText(name, { exact: true })).toBeVisible()
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByRole('tab', { name: /Misstankar/ }).click()
  await expect(phones[0].getByRole('button', { name: 'Misstankegrad 5' })).toHaveCount(30)
  await expectMobileFit(phones[0])
  // #685: även med en rad utfälld skrollar bara listan, aldrig sidan.
  await phones[0].getByRole('button', { name: /Vad som framkommit om/ }).first().click()
  await expect(phones[0].getByRole('region')).toBeVisible()
  await expectMobileFit(phones[0])
  for (const screen of phones) await screen.close()
})
