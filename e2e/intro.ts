import { expect } from '@playwright/test'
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
  await finishNisseSteps(phone)
}

// Sedan väljer man sin nisse, får se nissenamnet och går in i lobbyn (#899).
export async function finishNisseSteps(phone: Page) {
  await phone.getByRole('dialog', { name: 'Välj din nisse' }).getByRole('button', { name: 'Välj', exact: true }).click()
  const arrive = phone.getByRole('dialog', { name: 'Ditt nissenamn' })
  // Tog man ett foto i första steget placeras ansiktet i den valda nissen.
  const face = phone.getByRole('dialog', { name: 'Egen bild' })
  await arrive.or(face).waitFor()
  if (await face.isVisible()) await face.getByRole('button', { name: /Använd/ }).click()
  await arrive.getByRole('button', { name: 'Gå in' }).click()
  await arrive.waitFor({ state: 'detached' })
}

/** Öppnar länken från QR-koden och går igenom stegen till lobbyn. */
export async function joinGame(phone: Page, url: string, name?: string, level?: 'Vuxen' | 'Barn') {
  await answerCalls(phone)
  await phone.goto(url)
  await finishJoinSteps(phone, name, level)
}

// Det anonyma tipset (#212) ringer vid en slumpad tid efter minispelet och täcker mobilen. Spelaren svarar, lyssnar och
// lägger på innan testet fortsätter. samtal.spec.ts provar själva samtalet och går med utan den här hjälpen.
async function answerCalls(phone: Page) {
  // Det köpta samtalet (#217) delar utseende men är inte det anonyma tipset.
  const call = phone.locator('.anonymous-call:not(.call-sheet)')
  await phone.addLocatorHandler(call, async () => {
    // Efter en återanslutning ringer ett obesvarat samtal om från början.
    try {
      await call.getByRole('button', { name: 'Svara' }).click({ timeout: 2000 })
      await call.getByRole('button', { name: 'Lägg på' }).click({ timeout: 8000 })
    } catch (error) {
      // TV:n kan stänga detektivstugan mitt i samtalet. Då tystnar det och väntar till nästa stuga (#1117).
      if (await call.count()) throw error
    }
    // Ohörda tips köar till nästa stuga (#1117) och ringer då direkt efter varandra, så nästa får tas i sin tur.
  }, { noWaitAfter: true })
}

// Tar ett foto med kameran (Chromium har en låtsaskamera). Egen bild finns bara som kamera (#559).
export async function takePhoto(phone: Page) {
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
}

// Nissarnas fasta namn: namnet följer kroppen (beslut 2026-12-28).
export const NISSENAMN = 'Kanel-Nisse|Gran-Nisse|Knäck-Nisse|Snö-Nisse|Lingon-Nisse|Peppar-Nisse|Stjärna-Nisse|Fjäder-Nisse|Mistel-Nisse|Kotte-Nisse|Glögg-Nisse|Björk-Nisse|Tistel-Nisse|Mandel-Nisse|Natt-Nisse|Kardemumma-Nisse|Polka-Nisse|Clementin-Nisse|Ljus-Nisse|Skymning-Nisse|Krydda-Nisse|Nypon-Nisse|Kola-Nisse|Måne-Nisse|Pärla-Nisse|Järnek-Nisse|Saffran-Nisse|Glitter-Nisse|Halm-Nisse|Julros-Nisse'

/** Bläddrar i lobbyn till kroppen med det namnet, så att ett prov inte beror på lotten. */
export async function pickNisse(phone: Page, name: string) {
  const own = phone.getByRole('region', { name: 'Din nisse' })
  const figure = own.locator('.elf-portrait svg').first()
  for (let step = 0; step < 30 && (await own.locator('.elf-info .nisse-name').first().innerText()).trim() !== name; step++) {
    const before = await figure.getAttribute('data-nisse')
    await own.getByRole('button', { name: 'Nästa nissefigur' }).click()
    await expect(figure).not.toHaveAttribute('data-nisse', before!)
  }
  await expect(own.locator('.elf-info .nisse-name').first()).toHaveText(name)
}

/** Väljer Bara minispel och går tillbaka till lobbyn, där nissenamnet går att byta. Kräver två spelare. */
export async function miniLobby(tv: Page) {
  await tv.getByRole('button', { name: 'Bara minispel', exact: true }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Börja om spelet' }).click()
  await expect(tv.getByRole('button', { name: 'Bara minispel', exact: true })).toBeVisible()
}

// Namnen är text tills man trycker på dem.
export async function typeNisseName(phone: Page, name: string) {
  await phone.getByRole('region', { name: 'Din nisse' }).locator('.name-text.nisse-name').click()
  const field = phone.getByLabel('Ditt nissenamn')
  await field.fill(name)
  await field.press('Enter')
}
