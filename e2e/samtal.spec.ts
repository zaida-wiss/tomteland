import { test, expect } from '@playwright/test'
import { expectPlayers, skipIntro, skipSummary, skipWait, violations, helaSpelet } from './helpers.js'
import { cutText } from './inget-kapas.js'
import { fakeCallAudio, playedClips } from './samtalsljud.js'
import { finishJoinSteps } from './intro.js'
import { expectMobileFit } from './mobileFit.js'

// #212: det anonyma tipset i spelet, på TV och två små mobiler. Tiden lottas på servern, så TV:n hoppar över
// första stugan. Samtal ringer bara i detektivstugan (#1117), så tipset ringer direkt när nästa stuga öppnar.
test('det anonyma tipset ringer på mobilen, överlever en omladdning och syns aldrig på TV:n', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 } })).newPage()
    await fakeCallAudio(phone)
    await phone.goto(url!)
    await finishJoinSteps(phone)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [phone, other] = phones
  await helaSpelet(tv)
  await skipIntro(tv)
  for (const each of phones) await each.getByRole('button', { name: 'Redo', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
  await skipWait(tv)

  const ringing = phone.getByRole('heading', { name: 'Anonym Nisse ringer' })
  // Auktionen (#491) öppnar när väntetiden är slut. Utanför stugan ringer inget (#1117).
  await expect(phone.getByRole('button', { name: 'Avstå', exact: true })).toBeVisible()
  await expect(ringing).toHaveCount(0)
  for (const each of phones) await each.getByRole('button', { name: 'Avstå', exact: true }).click()
  for (const each of phones) await each.getByRole('button', { name: 'Klar', exact: true }).click()
  await expect(ringing).toHaveCount(0)
  await phone.getByRole('button', { name: 'Nästa', exact: true }).click()
  for (const each of phones) await each.getByRole('button', { name: 'Redo', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över minispelet' }).click()
  await skipSummary(tv)
  await expect(ringing).toBeVisible()
  await expect(other.getByRole('heading', { name: 'Anonym Nisse ringer' })).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Lägg på' })).toBeDisabled()
  const fits = async (where: string) => {
    await expectMobileFit(phone)
    expect(await cutText(phone), where).toEqual([])
    expect(await violations(phone), where).toEqual([])
  }
  // Luvan och knapparna står mitt på skärmen (#963).
  const mitt = async (where: string) => {
    for (const del of [phone.getByRole('img', { name: 'Tomteluva' }), ...await phone.locator('.anonymous-call .call-decline:only-child, .anonymous-call-buttons').all()]) {
      const box = (await del.boundingBox())!
      expect(Math.abs(box.x + box.width / 2 - 160), where).toBeLessThanOrEqual(1)
    }
  }
  // #1230: uppmaningen står vid svara-knappen och går att få uppläst.
  await expect(phone.getByText('Ta på dig hörlurar eller sänk volymen')).toBeInViewport({ ratio: 1 })
  await expect(phone.getByRole('button', { name: 'Läs upp uppmaningen' })).toBeInViewport({ ratio: 1 })
  await fits('ringer')
  await mitt('ringer')

  // #1224: rösten startar i trycket på gröna luren, i samtalsläge, och texten står där utan Redo.
  await phone.getByRole('button', { name: 'Svara' }).click()
  await expect(phone.getByRole('button', { name: 'Redo', exact: true })).toHaveCount(0)
  const message = phone.locator('.anonymous-call-message')
  const text = await message.innerText()
  await fits('meddelandet')
  // #904: vilken ledtråd det blir lottas, så prova också den längsta (clues.test.ts: 220 tecken och hälsningen).
  await message.evaluate(line => { line.textContent = 'Psst … jag har hört något. ' + 'Det var inte Skymning. '.repeat(10).slice(0, 220) })
  await fits('längsta meddelandet')
  await message.evaluate((line, original) => { line.textContent = original }, text)
  await mitt('meddelandet')
  const rost = [
    '/audio/samtal-lyft.mp3 play-and-record',
    '/audio/ledtrad-psst.mp3 play-and-record'
  ]
  // Sedan ledtrådens meningar, en i taget.
  await expect.poll(async () => (await playedClips(phone)).slice(0, 2)).toEqual(rost)
  // Ljudknappen läser upp det igen.
  await phone.getByRole('button', { name: 'Läs upp' }).click()
  await expect.poll(async () => (await playedClips(phone)).filter(clip => clip.includes('ledtrad-psst')).length).toBe(2)
  await expect(tv.locator('body')).not.toContainText(text)
  await expect(tv.locator('body')).not.toContainText('Anonym')

  // Obesvarat tills man lägger på: efter en omladdning ringer samma samtal om.
  await phone.reload()
  await expect(ringing).toBeVisible()
  await phone.getByRole('button', { name: 'Svara' }).click()
  await expect(message).toHaveText(text)
  await phone.getByRole('button', { name: 'Lägg på' }).click()
  await expect(other.getByRole('heading', { name: 'Anonym Nisse ringer' })).toBeVisible()
  // #1215: ledtråden antecknas av sig själv, utan hälsningen, som en egen punkt.
  await phone.getByRole('button', { name: /Spelbok/ }).click()
  await expect(phone.getByLabel('Mina anteckningar')).toHaveValue('• ' + text.replace('Psst … jag har hört något. ', ''))
  // #1229: efter att man har lagt på går ledtråden att spela upp igen ur spelboken.
  const horda = phone.getByRole('list', { name: 'Hörda ledtrådar' })
  await expect(horda.getByRole('listitem')).toHaveText([text.replace('Psst … jag har hört något. ', '')])
  await expect(horda.getByRole('button', { name: 'Läs upp' })).toBeInViewport({ ratio: 1 })
  expect(await violations(phone)).toEqual([])
  await phone.getByRole('button', { name: /Spelbok/ }).click()
  // Stugan stängs: det obesvarade tystnar på den andra mobilen och inget ringer på auktionen.
  await skipWait(tv)
  await expect(phone.getByRole('button', { name: 'Avstå', exact: true })).toBeVisible()
  await expect(other.getByRole('heading', { name: 'Anonym Nisse ringer' })).toHaveCount(0)
  for (const each of phones) await each.getByRole('button', { name: 'Avstå', exact: true }).click()
  await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
  await expect(ringing).toHaveCount(0)
  await phone.reload()
  await expect(phone.getByRole('button', { name: 'Klar', exact: true })).toBeVisible()
  await expect(ringing).toHaveCount(0)
  for (const each of phones) await each.close()
})
