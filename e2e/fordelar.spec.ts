import { test, expect, type Browser, type Page } from '@playwright/test'
import type { Advantage } from '@tomteland/shared'
import { giveAdvantages } from './fordelar.js'
import { giveView } from './spelvy.js'
import { violations, expectPlayers, skipWyr, skipIntro, helaSpelet } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame, pickNisse } from './intro.js'
import { QUESTIONS } from '../server/src/wyrQuestions.js'

// #449: spelarens egna fördelar ligger i en låda som dras ut nere på mobilen.
const kinds: Advantage['kind'][] = ['reveal', 'peek', 'pass', 'hacker', 'point']
const names = ['Avslöja uppdrag', 'Tjuvkika', 'Friköp', 'Tjuvknep', 'Peka ut']
const some = (count: number): Advantage[] => Array.from({ length: count }, (_, i) => ({ id: 'f' + i, kind: kinds[i % kinds.length], price: 10 }))

// Det längsta nissenamnet. Har man den kroppen, ska det varken delas eller knuffa ut något (#758).
const LONGEST = 'Kardemumma-Nisse'

async function start(browser: Browser, tv: Page, counts: number[], targets: number[] = [], names: (string | undefined)[] = []) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const [index, count] of counts.entries()) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    if (count) await giveAdvantages(phone, some(count), targets)
    await joinGame(phone, url!)
    await expectPlayers(tv, index + 1)
    const name = names[index]
    if (name) {
      await pickNisse(phone, name)
      await expect(tv.getByRole('list', { name: 'Spelare' }).getByText(name, { exact: true })).toBeVisible()
    }
    phones.push(phone)
  }
  await expect(phones[0].getByRole('button', { name: 'Dina fördelar' })).toHaveCount(0)
  await helaSpelet(tv)
  await expect(phones[0].getByTestId('phase')).toHaveText('Introduktion')
  return phones
}

const tab = (phone: Page) => phone.getByRole('button', { name: 'Dina fördelar' })
const drawer = (phone: Page) => phone.getByRole('region', { name: 'Dina fördelar' })
const height = async (phone: Page) => (await drawer(phone).boundingBox())!.height

async function swipe(phone: Page, dy: number) {
  const box = (await tab(phone).boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await phone.mouse.move(x, y)
  await phone.mouse.down()
  await phone.mouse.move(x, y + dy / 2)
  await phone.mouse.move(x, y + dy)
  await phone.mouse.up()
}

test('fliken syns längst ner även utan fördelar, och lådan går då bara att dra ut en kort bit', async ({ browser, page: tv }) => {
  const [phone, other] = await start(browser, tv, [0, 3])
  await expect(tab(phone)).toHaveAttribute('aria-expanded', 'false')
  const box = (await tab(phone).boundingBox())!
  expect(box.y + box.height).toBeCloseTo(568, 0)
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24)
  await expectMobileFit(phone)

  await tab(phone).click()
  await expect(tab(phone)).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer(phone).getByRole('listitem')).toHaveCount(0)
  const empty = await height(phone)
  expect(empty).toBeGreaterThan(0)
  await tab(other).click()
  expect(await height(other)).toBeGreaterThan(empty)
  await expect(tv.getByRole('button', { name: 'Dina fördelar' })).toHaveCount(0)
  for (const screen of [phone, other]) await screen.close()
})

// #608: när fingret släpper ska lådan ha sin slutliga höjd, inte höjden från draget tills pekaren släpps helt.
test('lådan har sin slutliga höjd i samma stund som den öppnas', async ({ browser, page: tv }) => {
  const [phone] = await start(browser, tv, [5, 0])
  // Dokumentets bubbelfas körs efter Reacts hantering av pointerup, men före lostpointercapture.
  await phone.evaluate(() => {
    document.addEventListener('pointerup', () => { (window as unknown as { atUp?: string }).atUp = document.getElementById('fordelar')!.style.height })
  })
  await swipe(phone, -60)
  expect(await phone.evaluate(() => (window as unknown as { atUp?: string }).atUp)).toBe('')
  await expect(tab(phone)).toHaveAttribute('aria-expanded', 'true')
})

test('lådan går att svepa, trycka på och nå med tangentbord, och nio fördelar ryms', async ({ browser, page: tv }) => {
  const [few, many] = await start(browser, tv, [5, 9])
  await expect(drawer(few)).toBeHidden()

  await swipe(few, -60)
  await expect(tab(few)).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer(few).getByRole('listitem')).toHaveText(names)
  await expect(drawer(few).locator('li img.fordel-bild')).toHaveCount(5)
  await swipe(few, 60)
  await expect(tab(few)).toHaveAttribute('aria-expanded', 'false')
  await expect(drawer(few)).toBeHidden()

  await tab(few).focus()
  await few.keyboard.press('Enter')
  await expect(drawer(few)).toBeVisible()
  await few.keyboard.press('Space')
  await expect(drawer(few)).toBeHidden()

  await tab(few).click()
  await tab(many).click()
  await expect(drawer(many).getByRole('listitem')).toHaveCount(9)
  // Lådan tar hela bredden och visar tre i bredd, även när uppdragens låda finns bredvid (#496).
  expect((await drawer(many).boundingBox())!.width).toBeCloseTo(320, 0)
  const rows = await drawer(many).getByRole('listitem').evaluateAll(items => items.map(item => item.getBoundingClientRect().y))
  expect(rows.filter(y => y === rows[0])).toHaveLength(3)
  expect(await height(many)).toBeGreaterThan(await height(few))
  for (const phone of [few, many]) {
    await expectNothingCut(phone, 'fördelslådan')
    await expectMobileFit(phone)
    expect(await violations(phone)).toEqual([])
  }
  for (const screen of [few, many]) await screen.close()
})

test('fliken täcker inget under Would you rather och charaden på 320 × 568', async ({ browser, page: tv }) => {
  test.slow()
  const phones = await start(browser, tv, [0, 0], [], [LONGEST, 'Skymning-Nisse'])
  const clear = async (phone: Page, name: string) => {
    const button = (await phone.getByRole('button', { name, exact: true }).boundingBox())!
    const flik = (await tab(phone).boundingBox())!
    expect(button.y + button.height, name).toBeLessThanOrEqual(flik.y)
    // Breda nissar får sticka ut ur sin bricka (wyr.css), så här mäts texten och sidans höjd.
    await expectNothingCut(phone, name)
    expect(await phone.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(568)
  }
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(phones[0].locator('.wyr-choices button')).toHaveCount(5)
  // Frågan lottas, så alla frågor provas: även den längsta ska rymmas ovanför fliken.
  for (const question of QUESTIONS) {
    const covered = await phones[0].evaluate(({ text, options }) => {
      document.querySelector('.wyr-question')!.textContent = text
      document.querySelectorAll('.wyr-answer').forEach((answer, i) => { answer.lastChild!.textContent = options[i]! })
      const done = [...document.querySelectorAll('button')].find(button => button.textContent === 'Klar')!
      return done.getBoundingClientRect().bottom - document.querySelector('[aria-controls=fordelar]')!.getBoundingClientRect().top
    }, question)
    expect(covered, `Klar under fliken vid fråga ${question.id}`).toBeLessThanOrEqual(0)
  }
  await clear(phones[0], 'Klar')
  await skipWyr(tv)
  await clear(phones[0], 'Spelbok')
  for (const phone of phones) await phone.close()
})

// #632: man trycker på fördelen, väljer spelare när det krävs och bekräftar med Använd.
test('en vald fördel visar vad den gör, och spelare väljs före Använd', async ({ browser, page: tv }) => {
  const [phone, other] = await start(browser, tv, [5, 0], [2], ['Kanel-Nisse', LONGEST])
  const region = drawer(phone)
  const use = region.getByRole('button', { name: 'Använd', exact: true })
  const check = async (view: string) => {
    await expectNothingCut(phone, view)
    await expectMobileFit(phone)
    expect(await violations(phone)).toEqual([])
  }

  await tab(phone).click()
  await region.getByRole('button', { name: 'Friköp' }).click()
  await expect(region).toContainText('Skicka uppgiften vidare när du blir utpekad.')
  // Introt pågår: det går inte att använda något än.
  await expect(use).toBeDisabled()
  await check('vald fördel utan val av spelare')
  // Fälls lådan in har ingenting hänt, och man börjar om från listan.
  await tab(phone).click()
  await tab(phone).click()
  await expect(region.getByRole('listitem')).toHaveCount(5)

  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await skipWyr(tv)
  await region.getByRole('button', { name: 'Tjuvkika' }).click()
  await expect(use).toBeDisabled()
  await region.getByRole('group', { name: 'Välj en spelare' }).getByRole('button').click()
  await expect(use).toBeEnabled()
  await check('vald fördel med val av spelare')
  // Linux i CI ritar texten någon pixel bredare. Det längsta ordet i namnet ska ha minst 4 px till godo (#758).
  expect(await region.locator('.elf-picker-namn').evaluate(name => {
    const word = document.createRange()
    word.setStart(name.firstChild!, 0)
    word.setEnd(name.firstChild!, name.textContent!.indexOf('-') + 1)
    return name.clientWidth - word.getBoundingClientRect().width
  })).toBeGreaterThanOrEqual(4)
  await region.getByRole('button', { name: 'Tillbaka' }).click()
  await expect(region.getByRole('listitem')).toHaveCount(5)
  for (const screen of [phone, other]) await screen.close()
})

// #497: svaret från Tjuvkika ryms på den minsta mobilen och läses upp del för del.
test('Tjuvkika: svaret syns före minispelet, ryms på mobilen och läses upp', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
  await giveView(phone, {
    answer: { kind: 'peek', nr: 1, seat: 1, found: true, text: 'Psst … jag har hört något. Den skyldige har inte en grön luva. Det hände där man måste ha mössan på.', clip: 'ledtrad-psst+ledtrad-plats-kall' },
    preparation: { about: 'Gör charader.', missing: [1], votes: 0, voted: false, ready: false }
  })
  const clips: string[] = []
  phone.on('request', request => { if (request.url().endsWith('.mp3')) clips.push(new URL(request.url()).pathname) })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  const other = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await joinGame(other, url!)
  await expectPlayers(tv, 2)
  await helaSpelet(tv)
  await expect(phone.getByRole('heading', { name: /^Tjuvkika:/ })).toBeVisible()
  expect(await violations(phone), 'mobil Tjuvkika').toEqual([])
  await expectNothingCut(phone, 'mobil Tjuvkika')
  await expectMobileFit(phone)
  await phone.locator('.fordel-svar').getByRole('button', { name: 'Läs upp' }).click()
  await expect.poll(() => clips).toContain('/audio/ledtrad-plats-kall.mp3')
  await phone.screenshot({ path: 'test-results/tjuvkika-mobil.png' })
  // Först när svaret är stängt kommer förberedelsen tillbaka.
  await phone.locator('.fordel-svar').getByRole('button', { name: 'Stäng' }).click()
  await expect(phone.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const page of [phone, other]) await page.context().close()
})

// #494: den utpekade ser vad man kan göra, med priset, och det ryms på den minsta mobilen.
test('Friköp: den utpekade kan skicka vidare, betala eller göra uppgiften', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
  await giveView(phone, {
    pointing: { by: 2, target: 1, you: true }, escape: { pass: 'f1', price: 40, choices: [2] },
    preparation: { about: 'Gör charader.', missing: [1], votes: 0, voted: false, ready: false }
  })
  await joinGame(phone, url!)
  await expectPlayers(tv, 1)
  const other = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  await joinGame(other, url!)
  await expectPlayers(tv, 2)
  await helaSpelet(tv)
  await expect(phone.getByRole('button', { name: 'Betala 40 tomtepengar' })).toBeVisible()
  const check = async (where: string) => {
    expect(await violations(phone), where).toEqual([])
    await expectNothingCut(phone, where)
    await expectMobileFit(phone)
  }
  await check('mobil Friköp')
  await phone.screenshot({ path: 'test-results/frikop-mobil.png' })
  await phone.getByRole('button', { name: 'Skicka vidare med Friköp' }).click()
  await expect(phone.getByRole('group', { name: 'Välj en spelare' })).toBeVisible()
  await check('mobil Friköp, välj')
  await phone.getByRole('button', { name: 'Tillbaka', exact: true }).click()
  await phone.getByRole('button', { name: 'Jag gör uppgiften' }).click()
  await expect(phone.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  for (const page of [phone, other]) await page.context().close()
})

// #557: den lottade visaren har knappen under sin charad, utan att något kapas på den minsta mobilen.
test('Friköp: den som visar charaden har knappen och uppdraget ryms', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    if (count === 1) await giveView(phone, { escape: { pass: 'f1', choices: [] } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await helaSpelet(tv)
  await skipIntro(tv)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  // Rundans Redo står kvar tills servern har svarat. Skådespelarens egen kommer efter den (#1247).
  await expect(phones[0].getByText('Se till att bara du ser skärmen.')).toBeVisible()
  await phones[0].getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(phones[0].getByTestId('charade-prompt')).toBeVisible()
  const button = phones[0].getByRole('button', { name: 'Använd Friköp' })
  await expect(button).toBeVisible()
  expect(await violations(phones[0]), 'mobil visare').toEqual([])
  await expectNothingCut(phones[0], 'mobil visare')
  await expectMobileFit(phones[0])
  await phones[0].screenshot({ path: 'test-results/frikop-charad.png' })
  for (const phone of phones) await phone.context().close()
})
