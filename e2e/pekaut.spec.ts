import { test, expect } from '@playwright/test'
import { giveView } from './spelvy.js'
import { joinGame } from './intro.js'
import { violations, expectPlayers } from './helpers.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// #493: Peka ut visas stort på TV:n, den som använde den väljer på mobilen. Vyn läggs in på vägen från servern.
for (const [name, fields, phoneText] of [
  ['valet', { by: 1, choices: [1, 2] }, 'Vem ska göra uppgiften?'],
  ['den utpekade', { by: 2, target: 1, you: true }, 'Du har blivit utpekad']
] as const) {
  test(`Peka ut, ${name}: TV:n och mobilen är tillgängliga och ingen text kapas`, async ({ browser, page: tv }) => {
    await giveView(tv, { pointing: { by: 1, target: 2 } })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })).newPage()
    await giveView(phone, { pointing: fields })
    await joinGame(phone, url!)
    await expectPlayers(tv, 1)
    const other = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    await joinGame(other, url!)
    await expectPlayers(tv, 2)
    await tv.getByRole('button', { name: 'Starta spelet' }).click()
    await expect(tv.getByRole('heading', { name: 'Peka ut' })).toBeVisible()
    await expect(tv.getByText(/gör uppgiften/)).toBeVisible()
    await expect(phone.getByRole('heading', { name: phoneText })).toBeVisible()
    expect(await violations(tv), 'TV Peka ut').toEqual([])
    expect(await violations(phone), 'mobil Peka ut').toEqual([])
    await expectNothingCut(tv, 'TV Peka ut')
    await expectNothingCut(phone, 'mobil Peka ut')
    await expectMobileFit(phone)
    for (const page of [phone, other]) await page.context().close()
  })
}
