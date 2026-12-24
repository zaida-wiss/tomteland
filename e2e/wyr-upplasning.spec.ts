import { test, expect, type Page } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'

// #168: uppläsningen på telefonen. Frågan och svaren läses i den ordning rutorna visas, markeringen följer med,
// knappen går att trycka om, och uppläsningen avbryts när frågan byts. Ljudet ersätts av en styrbar fake, så att
// testet ser varje klipp och kan gå vidare när användaren ska ha hört klart.
async function fakeAudio(phone: Page) {
  await phone.addInitScript(() => {
    const w = window as unknown as { played: string[], pauses: number, advance: () => void }
    w.played = []
    w.pauses = 0
    const made: { onended: (() => void) | null }[] = []
    // Det senaste klippet som startats är det som pågår; advance() avslutar det.
    w.advance = () => made.at(-1)?.onended?.()
    class FakeAudio {
      src = ''
      volume = 1
      onended: (() => void) | null = null
      play() {
        w.played.push(this.src)
        return Promise.resolve()
      }
      pause() { w.pauses++ }
      constructor() { made.push(this) }
    }
    ;(window as unknown as { Audio: unknown }).Audio = FakeAudio
  })
}

const played = (phone: Page) => phone.evaluate(() => (window as unknown as { played: string[] }).played)
const advance = (phone: Page) => phone.evaluate(() => (window as unknown as { advance: () => void }).advance())

test('uppläsningen läser frågan och svaren i rutornas ordning, markerar det som läses och avbryts vid frågebyte', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
    await fakeAudio(phone)
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(tv.getByText('fråga 1 av 8')).toBeVisible()

  for (const phone of phones) {
    const listen = phone.getByRole('button', { name: 'Läs upp', exact: true })
    await expect(listen).toBeVisible()
    // Rutornas ordning på just denna telefon: vänster till höger och uppifrån ned.
    const cells = await phone.locator('[data-option]').evaluateAll(list => list.map(cell => cell.getAttribute('data-option')))
    expect(cells).toHaveLength(5)
    // Tryckytor på mobil är minst 48 × 48 CSS-pixlar (beslut 2026-12-24): knappen och svarsrutorna.
    for (const target of [listen, ...await phone.locator('[data-option]').all()]) {
      const box = (await target.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48)
    }
    // Knappen täcks inte av symbolerna i marginalen (#441) och täcker ingen svarsruta.
    const mine = (await listen.boundingBox())!
    for (const other of await phone.locator('.spelbok-knapp, .egna-saker button, [data-option]').all()) {
      const box = (await other.boundingBox())!
      const overlap = mine.x < box.x + box.width && box.x < mine.x + mine.width && mine.y < box.y + box.height && box.y < mine.y + mine.height
      expect(overlap).toBe(false)
    }
    await listen.click()
    await expect(phone.getByRole('button', { name: 'Stoppa uppläsning' })).toBeVisible()
    const clips = await played(phone)
    expect(clips).toHaveLength(1)
    const id = clips[0].match(/wyr-fraga-(\w+)\.mp3$/)?.[1]
    expect(id).toMatch(/^[1-8][A-E]$/)
    // Frågan är markerad medan den läses upp, och ingen svarsruta.
    await expect(phone.locator('.wyr-question')).toHaveAttribute('data-reading', 'true')
    expect(await phone.locator('[data-reading]').count()).toBe(1)

    for (const [step, option] of cells.entries()) {
      await advance(phone)
      await expect.poll(() => played(phone).then(list => list.length)).toBe(step + 2)
      expect((await played(phone)).at(-1)).toBe(`/audio/wyr-svar-${id}-${option}.mp3`)
      await expect(phone.locator(`[data-option="${option}"]`)).toHaveAttribute('data-reading', 'true')
    }
    await advance(phone)
    // Klart: knappen är tillbaka och inget läses längre. Ett nytt tryck läser om från början.
    await expect(phone.getByRole('button', { name: 'Läs upp', exact: true })).toBeVisible()
    expect(await phone.locator('[data-reading]').count()).toBe(0)
    expect(await played(phone)).toHaveLength(cells.length + 1)
  }

  // Avbryts vid frågebyte: uppläsningen pågår, båda svarar och nästa fråga kommer. Inga fler klipp spelas.
  const phone = phones[0]
  await phone.getByRole('button', { name: 'Läs upp', exact: true }).click()
  const before = (await played(phone)).length
  const pausesBefore = await phone.evaluate(() => (window as unknown as { pauses: number }).pauses)
  for (const p of phones) {
    await p.locator('[data-option="0"]').click()
    await p.locator('[data-option="1"]').click()
    await p.getByRole('button', { name: 'Klar', exact: true }).click()
  }
  await expect(tv.getByText('fråga 1 av 8')).toBeVisible()
  await expect(phone.getByRole('button', { name: 'Läs upp', exact: true })).toHaveCount(0)
  await expect.poll(() => phone.evaluate(() => (window as unknown as { pauses: number }).pauses)).toBeGreaterThan(pausesBefore)
  await advance(phone)
  expect(await played(phone)).toHaveLength(before)
})
