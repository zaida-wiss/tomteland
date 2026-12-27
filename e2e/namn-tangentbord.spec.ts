import { test, expect } from '@playwright/test'

// #989: på Android krymper sidan när tangentbordet öppnas (interactive-widget=resizes-content). Namnfältet ska då
// ligga kvar med fokus, annars stängs tangentbordet direkt. Fokus och mindre höjd står här för tangentbordet.
for (const width of [360, 320]) {
  test(`namnfältet ligger kvar med fokus när tangentbordet tar halva skärmen, ${width} bred`, async ({ browser, page: tv }) => {
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const phone = await (await browser.newContext({ viewport: { width, height: 700 }, isMobile: true, hasTouch: true })).newPage()
    await phone.goto((await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!)
    await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
    const step = phone.getByRole('dialog', { name: 'Ditt namn' })
    const field = step.getByRole('textbox', { name: 'Ditt namn' })
    await field.tap()
    await phone.setViewportSize({ width, height: 380 })
    await expect(field).toBeVisible()
    await expect(field).toBeFocused()
    await phone.keyboard.type('Kim')
    await expect(field).toHaveValue('Kim')
    await phone.context().close()
  })
}
