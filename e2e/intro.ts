import type { Page } from '@playwright/test'

// Stegen efter QR-koden: hoppa över fotot, skriv namnet och välj Vuxen eller Barn (#544). Först då räknas man som spelare.
export async function finishJoinSteps(phone: Page, name = 'Kim', level: 'Vuxen' | 'Barn' = 'Vuxen') {
  await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await finishNameStep(phone, name, level)
}

export async function finishNameStep(phone: Page, name = 'Kim', level: 'Vuxen' | 'Barn' = 'Vuxen') {
  const step = phone.getByRole('dialog', { name: 'Ditt namn' })
  await step.getByRole('textbox', { name: 'Ditt namn' }).fill(name)
  await step.getByRole('button', { name: level }).click()
  await step.getByRole('button', { name: 'Klar' }).click()
  await step.waitFor({ state: 'detached' })
}

/** Öppnar länken från QR-koden och går igenom stegen till lobbyn. */
export async function joinGame(phone: Page, url: string, name?: string) {
  await answerCalls(phone)
  await phone.goto(url)
  await finishJoinSteps(phone, name)
}

// Det anonyma tipset (#212) ringer vid en slumpad tid efter minispelet och täcker mobilen. Spelaren svarar, lyssnar och
// lägger på innan testet fortsätter. samtal.spec.ts provar själva samtalet och går med utan den här hjälpen.
async function answerCalls(phone: Page) {
  // Det köpta samtalet (#217) delar utseende men är inte det anonyma tipset.
  const call = phone.locator('.anonymous-call:not(.call-sheet)')
  await phone.addLocatorHandler(call, async () => {
    // Efter en återanslutning ringer ett obesvarat samtal om från början.
    await call.getByRole('button', { name: 'Svara' }).click()
    await call.getByRole('button', { name: 'Jag är redo' }).click()
    await call.getByRole('button', { name: 'Lägg på' }).click()
  })
}

// Tar ett foto med kameran (Chromium har en låtsaskamera). Egen bild finns bara som kamera (#559).
export async function takePhoto(phone: Page) {
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
}

// Namnen är text tills man trycker på dem.
export async function typeNisseName(phone: Page, name: string) {
  await phone.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name').click()
  const field = phone.getByLabel('Ditt nissenamn')
  await field.fill(name)
  await field.press('Enter')
}
