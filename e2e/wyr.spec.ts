import { test, expect, type Locator, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { joinGame, pickNisse } from './intro.js'
import { expectPlayers } from './helpers.js'

const rules = ['button-name', 'image-alt', 'label', 'aria-allowed-attr', 'aria-required-attr', 'aria-valid-attr', 'aria-valid-attr-value', 'aria-roles', 'aria-hidden-focus', 'role-img-alt', 'svg-img-alt', 'duplicate-id-aria', 'color-contrast']
async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withRules(rules).include('.wyr').analyze()
  return result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
}

// #380: hela nissen, två tredjedelar av rutan, utan att täcka texten.
async function expectWholeElf(phone: Page, piece: Locator) {
  await expect(piece.locator('[data-nisse]')).toHaveAttribute('data-view', 'stand')
  const layout = await piece.evaluate(button => {
    const board = button.closest('.wyr-board')!
    const cell = board.querySelector('[data-option]')!.getBoundingClientRect()
    const elf = button.getBoundingClientRect()
    // Den ritade figurens höjd. Provas även med en låg och bred bild (N19), som annars krymper.
    const svg = button.querySelector('svg')!
    const own = svg.getAttribute('viewBox')!
    const drawn = [own, '0 194 600 694'].map(box => {
      svg.setAttribute('viewBox', box)
      return svg.getScreenCTM()!.d * Number(box.split(' ')[3]) / cell.height
    })
    svg.setAttribute('viewBox', own)
    return {
      drawn,
      width: elf.width / cell.width
    }
  })
  for (const share of layout.drawn) {
    expect(share).toBeGreaterThan(.62)
    expect(share).toBeLessThan(.7)
  }
  // Mitten av rutan ska gå att klicka även när båda nissarna står där.
  expect(layout.width).toBeLessThan(.45)
  expect(await phone.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

// Beslut 2026-12-23 (#585): instruktionen står i den lediga rutan, ovanför nissen, och båda är centrerade i rutan.
async function expectCenteredInSlot(phone: Page, piece: Locator) {
  const slot = phone.getByTestId('wyr-slot')
  const text = slot.getByRole('heading', { level: 3 })
  await expect(text).toBeVisible()
  const [box, words, elf] = [(await slot.boundingBox())!, (await text.boundingBox())!, (await piece.locator('svg').first().boundingBox())!]
  const middle = (b: typeof box) => b.x + b.width / 2
  expect(Math.abs(middle(words) - middle(box))).toBeLessThan(3)
  expect(Math.abs(middle(elf) - middle(box))).toBeLessThan(3)
  await expect(text).toHaveCSS('text-align', 'center')
  expect(words.y).toBeGreaterThanOrEqual(box.y - 1)
  expect(words.y + words.height).toBeLessThanOrEqual(elf.y + 1)
  expect(elf.y + elf.height).toBeLessThanOrEqual(box.y + box.height + 1)
}

// Beslut 2026-12-24 (#747): det man ska läsa först är gult och fet stil, och texterna har luft ned och in i sina rutor.
async function expectFocusText(phone: Page) {
  const heading = phone.getByTestId('wyr-slot').getByRole('heading', { level: 3 })
  const yellow = 'rgb(255, 211, 107)'
  await expect(heading).toHaveCSS('color', yellow)
  // Bara en gul text i vyn: frågan är ljus medan man väljer.
  await expect(phone.locator('.wyr-question')).not.toHaveCSS('color', yellow)
  // Färgen är inte ensam signal: instruktionen är också fet, till skillnad från svaren.
  const weight = (target: Locator) => target.evaluate(e => Number(getComputedStyle(e).fontWeight))
  expect(await weight(heading)).toBeGreaterThan(await weight(phone.locator('.wyr-answer').first()))
  const air = await phone.locator('.wyr-slot h3, .wyr-answer').evaluateAll(all => all.map(element => {
    const box = (element.closest('.wyr-slot') ?? element).getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(element)
    const words = range.getBoundingClientRect()
    const answer = element.matches('.wyr-answer')
    return Math.min(words.top - box.top, words.left - box.left, box.right - words.right, answer ? box.bottom - words.bottom : Infinity)
  }))
  for (const space of air) expect(space).toBeGreaterThanOrEqual(6)
}

// Texten ska ligga över nissen om de möts. Texten tvingas över hela rutan, så att mötet alltid sker, oavsett teckensnitt.
async function expectTextAboveElf(phone: Page, piece: Locator) {
  const size = phone.viewportSize()!
  await phone.setViewportSize({ width: 320, height: 568 })
  const covered = await piece.evaluate(button => {
    const elf = button.getBoundingClientRect()
    const x = elf.left + elf.width / 2, y = elf.top + elf.height / 2
    // Rutan där nissen står, inte första rutan i DOM: alternativen slumpas på telefonen (#413).
    const cell = [...button.closest('.wyr-board')!.querySelectorAll<HTMLElement>('[data-option]')]
      .find(option => { const r = option.getBoundingClientRect(); return r.left <= x && x <= r.right && r.top <= y && y <= r.bottom })!
    const text = cell.lastElementChild as HTMLElement
    const own = text.getAttribute('style')
    const cellOwn = cell.getAttribute('style')
    // Rutan är förankring för texten, så att den täcker just den rutan. Annars täcker den hela spelytan och mätningen beror på scroll.
    cell.style.position = 'relative'
    text.style.position = 'absolute'
    text.style.gridRow = '1 / -1'
    text.style.inset = '0'
    const box = text.getBoundingClientRect()
    const hit = document.elementFromPoint(x, y)
    const result = { overlap: elf.bottom - box.top, onTop: !!hit && text.contains(hit) }
    text.setAttribute('style', own ?? '')
    cell.setAttribute('style', cellOwn ?? '')
    return result
  })
  expect(covered.overlap).toBeGreaterThan(3)
  expect(covered.onTop).toBe(true)
  await phone.setViewportSize(size)
}

// Would you rather: alla placerar sig hemligt och gissar var kompisen står, sedan visar TV:n var alla stod och träffarna.
test('Would you rather: hemliga val, avslöjande på TV:n och åtta frågor före första rundan', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  const frames: string[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    phone.on('websocket', socket => socket.on('framesent', frame => frames.push(String(frame.payload))))
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    // Den första får en bestämd nisse, så att lotten inte kan ge den det namn som kompisen ska välja.
    if (count === 1) await pickNisse(phone, 'Kanel')
    phones.push(phone)
  }
  // Det längsta nissenamnet på kompisen, så att instruktionens höjd inte beror på lotten (#964).
  await pickNisse(phones[1]!, 'Kardemumma')
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()

  const order: string[] = []
  for (let question = 1; question <= 8; question++) {
    await expect(tv.getByText(`fråga ${question} av 8`)).toBeVisible()
    await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
    const text = await tv.locator('.wyr-question').innerText()
    if (question === 3) await phones[0].reload()
    for (const phone of phones) await expect(phone.locator('.wyr-question')).toHaveText(text)
    // Klar går inte att trycka innan både eget val och gissning är gjorda.
    if (question === 1) for (const screen of [tv, phones[0]]) expect(await violations(screen)).toEqual([])
    const klar = phones[0].getByRole('button', { name: 'Klar', exact: true })
    await expect(klar).toBeDisabled()
    // #173: samma spelplan för båda placeringarna, med nya nissar på startplatsen varje fråga.
    const phone = phones[0]
    const mine = phone.getByRole('button', { name: /^Din nisse/ })
    const friend = phone.getByRole('button', { name: /^Kompisens nisse/ })
    await expect(phone.getByTestId('wyr-slot')).toHaveCount(1)
    await expect(mine).toHaveAttribute('aria-pressed', 'true')
    // #380: först syns bara din egen nisse och bara instruktionen om att placera den.
    await expect(friend).toHaveCount(0)
    await expect(mine).toHaveAccessibleName(/startplats/)
    await expect(phone.getByRole('heading', { level: 3 })).toHaveText('Placera din nisse')
    await expectCenteredInSlot(phone, mine)
    await expectFocusText(phone)
    // Symbolen står framför svarstexten, inte där nissen ska stå.
    for (const [symbol, words] of await phone.locator('[data-option]').evaluateAll(cells => cells.map(cell => {
      const range = document.createRange()
      range.selectNodeContents([...cell.querySelectorAll('span')].at(-1)!)
      return [cell.querySelector('.wyr-symbol')!, range].map(part => { const r = part.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom } })
    }))) {
      expect(symbol.right).toBeLessThanOrEqual(words.left + 1)
      expect(symbol.top).toBeGreaterThanOrEqual(words.top - 8)
    }
    // Frågan har luft omkring sig och går inte under marginalens symboler.
    const asked = (await phone.locator('.wyr-question').evaluate(e => { const range = document.createRange(); range.selectNodeContents(e); const r = range.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom } }))
    expect(asked.top).toBeGreaterThanOrEqual(6)
    for (const symbol of await phone.locator('main button:not(.wyr button), body > button').all()) {
      const r = await symbol.boundingBox()
      if (r && r.y < asked.bottom) expect(r.x >= asked.right || r.x + r.width <= asked.left, 'frågan krockar med en symbol').toBe(true)
    }
    // Ovanför rutorna syns bara frågan. Räknaren finns kvar för skärmläsare.
    expect(await phone.locator('.wyr-mobile > :not(.wyr-board, .wyr-main)').evaluateAll(all => all.filter(e => e.getBoundingClientRect().height > 1).map(e => e.className))).toEqual(['wyr-question'])
    await expect(phone.getByRole('group', { name: /gissning/ })).toHaveCount(0)
    await expectWholeElf(phone, mine)
    await expect(klar).toBeInViewport({ ratio: 1 })
    expect(await phone.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true)
    // Båda väljer ruta 0 och gissar ruta 0: båda träffar.
    // Alternativen ligger i slumpad ordning på telefonen, så rutan hittas via alternativets text.
    const first = (await tv.getByTestId('wyr-option-0').locator('.wyr-text').textContent())!
    if (question === 1) {
      const answers = phone.getByRole('group', { name: 'Din plats' }).getByRole('button')
      const target = answers.and(phone.getByRole('button', { name: first, exact: true }))
      const other = answers.filter({ hasNotText: first }).first()
      const otherText = (await other.locator('span').last().textContent())!
      await mine.dragTo(klar)
      await expect(friend).toHaveCount(0)
      await mine.dragTo(target)
      // Nu kommer den andra nissen, på startplatsen, tillsammans med sin instruktion.
      await expect(friend).toBeEnabled()
      await expect(friend).toHaveAccessibleName(/startplats/)
      await expect(phone.getByRole('heading', { level: 3 })).toHaveText(/^Placera din nissekompis .+/)
      await expectCenteredInSlot(phone, friend)
      await expectFocusText(phone)
      await expectWholeElf(phone, friend)
      await expectTextAboveElf(phone, mine)
      await expect(klar).toBeDisabled()
      await friend.dragTo(target)
      await expect(klar).toBeEnabled()
      expect(await mine.getAttribute('aria-label')).toContain(first)
      expect(await friend.getAttribute('aria-label')).toContain(first)
      await mine.dragTo(other)
      expect(await mine.getAttribute('aria-label')).toContain(otherText)
      expect(await friend.getAttribute('aria-label')).toContain(first)
      await mine.dragTo(klar)
      expect(await mine.getAttribute('aria-label')).toContain(otherText)
      await mine.press('Enter')
      await target.press('Space')
      expect(await mine.getAttribute('aria-label')).toContain(first)
      await friend.press('Space')
      await other.press('Enter')
      expect(await friend.getAttribute('aria-label')).toContain(otherText)
      await target.press('Enter')
      await mine.press('Enter')
    }
    for (const phone of phones) {
      await phone.getByRole('group', { name: 'Din plats' }).getByRole('button', { name: first, exact: true }).click()
      await phone.getByRole('group', { name: /Din gissning om/ }).getByRole('button', { name: first, exact: true }).click()
    }
    // Fem svar i rader om två, två och ett, och en tom sjätte ruta.
    if (question === 1) {
      const group = phones[0].getByRole('group', { name: 'Din plats' })
      await expect(group.getByRole('button')).toHaveCount(5)
      await expect(group.getByTestId('wyr-slot')).toHaveCount(1)
    }
    order.push(await phones[0].getByRole('group', { name: 'Din plats' }).getByRole('button').allTextContents().then(t => t.join('|')))
    await phones[0].getByRole('button', { name: 'Klar', exact: true }).click()
    // Ännu inte avslöjat för TV:n eller den andra telefonen: bara vem som har svarat.
    await expect(phones[0].getByText('Titta på TV:n')).toBeVisible()
    await expect(tv.getByTestId('wyr-hits')).toHaveCount(0)
    // Spelarpanelen uppe på TV:n visar vem som har svarat och vem man väntar på, utan att visa vad någon valde.
    const panel = tv.getByRole('list', { name: 'Spelare' })
    await expect(panel.getByRole('img', { name: 'Har svarat' })).toHaveCount(1)
    await expect(panel.getByRole('img', { name: 'Väntar på svar' })).toHaveCount(1)
    await phones[1].getByRole('button', { name: 'Klar', exact: true }).click()
    await expect(tv.getByTestId('wyr-hits')).toBeVisible()
    // Efter avslöjandet visar panelen vem som är klar för nästa fråga.
    await expect(tv.getByRole('list', { name: 'Spelare' }).getByRole('img', { name: 'Klar för nästa fråga' })).toHaveCount(0)
    await expect(tv.getByTestId('wyr-hits').locator('li')).toHaveCount(2)
    await expect(tv.locator('.wyr-standing-elf').getByText(/\+60/)).toHaveCount(2)
    await expect(tv.locator('.wyr-key')).toBeInViewport({ ratio: 1 })
    await expect(panel.getByRole('img', { name: (60 * question) + ' tomtepengar', exact: true })).toHaveCount(2)
    // Nissarna tonar in; kontrasten mäts när animationen är klar.
    if (question === 1) await tv.waitForTimeout(600)
    if (question === 1) for (const screen of [tv, phones[1]]) expect(await violations(screen)).toEqual([])
    // Man går inte vidare förrän alla är klara.
    await phones[1].getByRole('button', { name: 'Redo' }).click()
    await expect(tv.getByRole('list', { name: 'Spelare' }).getByRole('img', { name: 'Klar för nästa fråga' })).toHaveCount(1)
    await expect(tv.getByTestId('wyr-hits')).toBeVisible()
    await phones[0].getByRole('button', { name: 'Redo' }).click()
  }
  // Alternativens rutor slumpas på telefonen: minst två olika ordningar under åtta frågor (annars är det en slump på 1 av 120 upphöjt till sju).
  expect(new Set(order).size).toBeGreaterThan(1)
  // Efter åttonde frågan börjar första rundan.
  for (const screen of [tv, ...phones]) await expect(screen.getByTestId('phase')).toHaveText('Runda 2')
  // Valen skickades som siffror och aldrig som text, och ingen text om valen nådde TV:n förrän avslöjandet.
  expect(frames.join('')).not.toContain('pepparkakor')
  for (const phone of phones) await phone.close()
})
