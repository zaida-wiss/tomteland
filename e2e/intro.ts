import type { Page } from '@playwright/test'

// Hoppar över de två första stegen på telefonen: fotot och namnet.
export async function skipJoinSteps(phone: Page) {
  await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await phone.getByRole('dialog', { name: 'Ditt namn' }).getByRole('button', { name: 'Hoppa över' }).click()
}

// Namnen är text tills man trycker på dem.
export async function typeNisseName(phone: Page, name: string) {
  await phone.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name').click()
  const field = phone.getByLabel('Ditt nissenamn')
  await field.fill(name)
  await field.press('Enter')
}
