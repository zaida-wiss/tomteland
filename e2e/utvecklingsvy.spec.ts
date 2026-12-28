import { test, expect } from '@playwright/test'

// #451: utvecklingsvyn har en knapp för lobbyn, introt, varje runda från 2 till 10 och finalen.
// Körs mot utvecklingsservern (playwright.samtal.config.ts), eftersom vyn bara finns i utvecklingsbygget.
const places = ['Lobbyn', 'Introt', 'Runda 2', 'Runda 3', 'Runda 4', 'Runda 5', 'Runda 6', 'Runda 7', 'Runda 8', 'Runda 9', 'Runda 10', 'Finalen', 'Gissa tiden', 'Reaktionsfoto', 'Säker på det? Muntligt', 'Ballongtävlingen', 'Nisseauktionen']

test('utvecklingsvyn har en knapp för varje plats', async ({ page }) => {
  await page.goto('/dev/')
  for (const name of places) await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
})

// #503: Rita-gissa är byggt, så knappen från #484 är aktiv (beslut 2026-12-23: blir aktiv när minispelet byggs).
test('utvecklingsvyn har en aktiv knapp för Rita-gissa', async ({ page }) => {
  await page.goto('/dev/')
  await expect(page.getByRole('button', { name: 'Rita-gissa', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Rita-gissa: saknas' })).toHaveCount(0)
})

// #554: lagspelet kräver fyra spelare, så knappen hämtar två extra och startar julcharaderna.
test('utvecklingsvyn har en knapp för julcharader i lag', async ({ page }) => {
  await page.goto('/dev/')
  await expect(page.getByRole('button', { name: 'Julcharader: lag', exact: true })).toBeEnabled()
})

// #738: lagspelet i Rita-gissa kräver fyra spelare med var sin mobil.
test('utvecklingsvyn har en knapp för fyra mobiler', async ({ page }) => {
  await page.goto('/dev/')
  await expect(page.getByRole('button', { name: 'Fyra mobiler', exact: true })).toBeEnabled()
})

// #843: en platshållare per minispel, med namn och kort ram.
test('utvecklingsvyn visar en platshållare per minispel', async ({ page }) => {
  await page.goto('/dev/')
  await expect(page.getByRole('listitem')).toHaveCount(9)
  await expect(page.getByRole('listitem').filter({ hasText: 'Gissa tiden' })).toContainText('Stoppa din tid')
})

// Knapparna står i spelets ordning, under rubriker, med varje byggt minispel.
test('utvecklingsvyn grupperar knapparna i spelets ordning', async ({ page }) => {
  await page.goto('/dev/')
  const groups = page.locator('#places section')
  await expect(groups.locator('h2')).toHaveText(['Spelets gång: start', 'Varje runda', 'Minispel', 'Spelets gång: slutet', 'Verktyg'])
  await expect(groups.nth(0).getByRole('button')).toHaveText(['Lobbyn', 'Introt', 'Would you rather', 'Resultat efter Would you rather', 'Vad som har hänt'])
  await expect(groups.nth(1).getByRole('button')).toHaveText(['Nisseauktionen', 'Väntan efter minispelet', 'Köp samtal', 'Snart minispel', 'Utfallet', 'Resultatlistan',
    ...Array.from({ length: 9 }, (_, i) => `Runda ${i + 2}`)])
  await expect(groups.nth(2).getByRole('button')).toHaveText(['Julcharader', 'Julcharader: lag', 'Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Reaktionsfoto',
    'Säker på det? Muntligt', 'Bokstavsgröten', 'Rita-gissa', 'Skridskoåkning', 'Skridskolopp', 'Paketet som sprängs'])
  await expect(groups.nth(3).getByRole('button')).toHaveText(['Gissningen', 'Finalen'])
  await expect(groups.nth(4).getByRole('button')).toHaveText(['Nytt spel', 'Fyra mobiler'])
})
