import type { Page } from '@playwright/test'

// Efter introt spelas Would you rather. De flesta tester gäller första rundan, så TV:n hoppar över introt och Would you rather.
export async function skipIntro(tv: Page) {
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över Would you rather' }).click()
}
