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
  await skipWait(tv)
}

// Efter Would you rather öppnar Nisseauktionen i utvecklingsläget (#897). Den driftsatta servern säljer inget.
export async function skipWyr(tv: Page) {
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
  // Skärmen med vad som har hänt (#946).
  const news = tv.getByRole('button', { name: 'Hoppa vidare' })
  await news.waitFor()
  tv.once('dialog', dialog => void dialog.accept())
  await news.click()
  const auction = tv.getByRole('button', { name: 'Hoppa över auktionen' })
  await auction.or(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).waitFor()
  if (await auction.isVisible()) await skipAuction(tv)
}

// Tre minuter före och efter varje minispel (#322): TV:n hoppar över dem i stället för att vänta.
export async function skipWait(tv: Page) {
  const button = tv.getByRole('button', { name: 'Hoppa över väntetiden' })
  await button.waitFor()
  tv.once('dialog', dialog => void dialog.accept())
  await button.click()
}

// Efter de tre minuterna efter ett minispel, utom det sista, öppnar Nisseauktionen i utvecklingsläget (#491).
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
