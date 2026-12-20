import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const rules = ['button-name', 'image-alt', 'label', 'aria-allowed-attr', 'aria-required-attr', 'aria-valid-attr', 'aria-valid-attr-value', 'aria-roles', 'aria-hidden-focus', 'role-img-alt', 'svg-img-alt', 'duplicate-id-aria', 'color-contrast']
async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withRules(rules).include('.wyr').analyze()
  return result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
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
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()

  for (let question = 1; question <= 8; question++) {
    await expect(tv.getByText(`fråga ${question} av 8`)).toBeVisible()
    await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
    // Klar går inte att trycka innan både eget val och gissning är gjorda.
    if (question === 1) for (const screen of [tv, phones[0]]) expect(await violations(screen)).toEqual([])
    const klar = phones[0].getByRole('button', { name: 'Klar', exact: true })
    await expect(klar).toBeDisabled()
    // Båda väljer ruta 0 och gissar ruta 0: båda träffar.
    for (const phone of phones) {
      await phone.getByRole('group', { name: 'Din plats' }).getByRole('button').first().click()
      await phone.getByRole('group', { name: /Din gissning om/ }).getByRole('button').first().click()
    }
    await phones[0].getByRole('button', { name: 'Klar', exact: true }).click()
    // Ännu inte avslöjat för TV:n eller den andra telefonen: bara vem som har svarat.
    await expect(phones[0].getByText('Väntar på de andra')).toBeVisible()
    await expect(tv.getByTestId('wyr-hits')).toHaveCount(0)
    await phones[1].getByRole('button', { name: 'Klar', exact: true }).click()
    await expect(tv.getByTestId('wyr-hits')).toBeVisible()
    await expect(tv.getByTestId('wyr-hits').locator('li')).toHaveCount(2)
    if (question === 1) for (const screen of [tv, phones[1]]) expect(await violations(screen)).toEqual([])
    await phones[1].getByRole('button', { name: 'Nästa fråga' }).click()
  }
  // Efter åttonde frågan börjar första rundan.
  for (const screen of [tv, ...phones]) await expect(screen.getByTestId('phase')).toHaveText('Runda 1')
  // Valen skickades som siffror och aldrig som text, och ingen text om valen nådde TV:n förrän avslöjandet.
  expect(frames.join('')).not.toContain('pepparkakor')
  for (const phone of phones) await phone.close()
})
