import { test, expect } from '@playwright/test'

// #451: utvecklingsvyn har en knapp för lobbyn, introt, varje runda från 2 till 10 och finalen.
// Körs mot utvecklingsservern (playwright.samtal.config.ts), eftersom vyn bara finns i utvecklingsbygget.
const places = ['Lobbyn', 'Introt', 'Runda 2', 'Runda 3', 'Runda 4', 'Runda 5', 'Runda 6', 'Runda 7', 'Runda 8', 'Runda 9', 'Runda 10', 'Finalen', 'Gissa tiden']

test('utvecklingsvyn har en knapp för varje plats', async ({ page }) => {
  await page.goto('/dev/')
  for (const name of places) await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
})

// #484: Rita-gissa finns med som inaktiv knapp märkt ”saknas” tills minispelet byggs (beslut 2026-12-23).
test('utvecklingsvyn visar Rita-gissa som inaktiv knapp märkt saknas', async ({ page }) => {
  await page.goto('/dev/')
  const button = page.getByRole('button', { name: 'Rita-gissa: saknas', exact: true })
  await expect(button).toBeVisible()
  await expect(button).toBeDisabled()
})

// #554: lagspelet kräver fyra spelare, så knappen hämtar två extra och startar julcharaderna.
test('utvecklingsvyn har en knapp för julcharader i lag', async ({ page }) => {
  await page.goto('/dev/')
  await expect(page.getByRole('button', { name: 'Julcharader: lag', exact: true })).toBeEnabled()
})
