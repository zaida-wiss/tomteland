import { test, expect, type Page } from '@playwright/test'
import { skipJoinSteps } from './intro.js'

// #378: bakgrunden följer TV:ns bredd, och spelbrädet ligger som ett band över himlen.
// Sista lagret är bakgrundsfärgen; bilden ligger näst sist.
const image = (tv: Page) => tv.locator('#root').evaluate(node => ({
  size: getComputedStyle(node).backgroundSize.split(', ').at(-2),
  position: getComputedStyle(node).backgroundPosition.split(', ').at(-2)
}))

async function expectBoardAndImage(tv: Page, size: (width: number) => string) {
  const bar = tv.getByRole('list', { name: 'Spelare' })
  // 1920×950: bredare än bilden. 1920×1200: högre än bilden.
  for (const [width, height] of [[1920, 950], [1920, 1200], [1280, 720]] as const) {
    await tv.setViewportSize({ width, height })
    expect(await image(tv), `${width}×${height}`).toEqual({ size: size(width), position: '50% 100%' })
    const box = (await bar.boundingBox())!
    expect([box.x, box.y, box.width], `brädet går från kant till kant, ${width}×${height}`).toEqual([0, 0, width])
    // Brädet fyller mellanrummet ovanför bilden, och är aldrig lägre än en femtedel av skärmen.
    expect(box.height).toBeGreaterThanOrEqual(Math.max(height * .2, height - width * 9 / 16) - 1)
    expect(await tv.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
}

test('TV: hela bakgrunden i full bredd under spelbrädet, i lobbyn och i spelet', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await expect(tv.getByTestId('players')).toHaveText('1')
  const second = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await second.goto(url!)
  await expect(tv.getByTestId('players')).toHaveText('2')

  // Brädets mått och utseende, för att jämföra lobbyn med spelet.
  const board = () => tv.getByRole('list', { name: 'Spelare' }).evaluate(node => {
    const style = (element: Element) => { const s = getComputedStyle(element); return [s.color, s.backgroundColor, s.backdropFilter, s.textShadow] }
    return { box: node.getBoundingClientRect().toJSON(), board: style(node), player: style(node.querySelector('li')!), name: style(node.querySelector('.mini-name')!) }
  })
  await expectBoardAndImage(tv, width => `${width}px ${width * 9 / 16}px`)
  const lobby = await board()
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
  expect(await board(), 'samma bräde i spelet som i lobbyn').toEqual(lobby)
  await expectBoardAndImage(tv, () => '100% auto')
  await phone.close()
  await second.close()
})
