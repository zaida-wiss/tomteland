import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

// TV:n har inget antal mobiler (#688): anslutna spelare syns som bilder med grön ram.
export async function expectPlayers(tv: Page, count: number) {
  await expect(tv.locator('.player-bar .ring.on')).toHaveCount(count)
}

// Efter introt spelas Would you rather. De flesta tester gäller första rundan, så TV:n hoppar över introt och Would you rather.
export async function skipIntro(tv: Page) {
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await skipWyr(tv)
}

// Efter Would you rather öppnar Nisseauktionen (#897). I spelet säljs bara Peka ut (#1219).
export async function skipWyr(tv: Page) {
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  // Resultatlistan (#760) och skärmen med vad som har hänt (#946).
  await expect(tv.getByRole('region', { name: 'Resultat och poäng' })).toBeVisible()
  await goOn(tv)
  await expect(tv.locator('.story')).toContainText('slår larm')
  await goOn(tv)
  const auction = tv.getByRole('button', { name: 'Hoppa över auktionen' })
  await auction.or(tv.getByRole('heading', { name: 'Snart minispel' })).waitFor()
  if (await auction.isVisible()) await skipAuction(tv)
}

// Lämnar spelet: rutan öppnas, och knappen hålls in tills servern har bekräftat (#1306).
export async function leaveGame(phone: Page) {
  await phone.getByRole('button', { name: 'Lämna spelet', exact: true }).click()
  await phone.getByRole('button', { name: 'Håll in för att lämna' }).click({ delay: 2200 })
  await expect(phone.getByRole('status')).toContainText('Du har lämnat spelet')
}

// Går vidare från en skärm där alla annars trycker Klar.
export async function goOn(tv: Page) {
  const button = tv.getByRole('button', { name: 'Hoppa vidare' })
  await button.waitFor()
  tv.once('dialog', dialog => void dialog.accept())
  await button.click()
}

// Efter ett minispel: förbi utfallet och resultatlistan (#760).
export async function skipSummary(tv: Page) {
  await goOn(tv)
  await expect(tv.getByRole('region', { name: 'Resultat och poäng' })).toBeVisible()
  await goOn(tv)
}

// Tre minuter efter varje minispel (#322): TV:n hoppar över dem i stället för att vänta.
export async function skipWait(tv: Page) {
  const button = tv.getByRole('button', { name: 'Hoppa över väntetiden' })
  await button.waitFor()
  tv.once('dialog', dialog => void dialog.accept())
  await button.click()
}

// Efter de tre minuterna efter ett minispel, utom det sista, öppnar Nisseauktionen (#491).
export async function skipAuction(tv: Page) {
  const button = tv.getByRole('button', { name: 'Hoppa över auktionen' })
  await button.waitFor()
  tv.once('dialog', dialog => void dialog.accept())
  await button.click()
}

// Designspecens tillgänglighetsregler (docs/design/DESIGN_SYSTEM.md): knappar och bilder har namn, ARIA är giltig,
// formulärfält har etiketter, språk är satt. Kontrast kontrolleras separat när den tecknade stilen (#83) är på plats.
const rules = ['button-name', 'image-alt', 'input-image-alt', 'label', 'aria-allowed-attr', 'aria-required-attr',
  'aria-valid-attr', 'aria-valid-attr-value', 'aria-roles', 'aria-hidden-focus', 'html-has-lang', 'link-name',
  'role-img-alt', 'svg-img-alt', 'duplicate-id-aria', 'select-name']

export async function violations(page: Page) {
  const result = await new AxeBuilder({ page }).withRules(rules).analyze()
  return result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
}

// #1075: inför varje ny runda trycker alla Redo. `phones` är de som väntas.
export async function redoRound(tv: Page, phones: Page[], round: number, rounds: number) {
  const title = tv.getByRole('heading', { name: `Omgång ${round} av ${rounds}` })
  await expect(title).toBeVisible({ timeout: 45000 })
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(title).toHaveCount(0)
}

/** Skridskobanornas gemensamma uppställning (#1159): alla trycker Redo, sedan börjar turordningen. */
export async function setupRound(tv: Page, phones: Page[]) {
  const title = tv.getByRole('heading', { name: 'Ställ in mobilerna' })
  await expect(title).toBeVisible()
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(title).toHaveCount(0)
}

// Hela spelet börjar med att välja mysterium (#1277).
export async function helaSpelet(tv: Page, title = 'Renen med bjällran') {
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await tv.getByRole('button', { name: title }).click()
  await tv.getByRole('button', { name: 'Starta', exact: true }).click()
}
