import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Gissning } from './Gissning'
import { GissningarKnapp } from './GissningarKnapp'
import { Spelbok } from './Spelbok'
import { TvSymboler } from './TvSymboler'

const text = (html: string) => html.replace(/<[^>]+>/g, '').trim()
const guess = (canGuess: boolean) => ({ canGuess, attemptsLeft: 1, options: { culprit: [], item: [], place: [], motive: [] } }) as unknown as Parameters<typeof Gissning>[0]['guess']

// #441: Spelbok och Gissa är fasta symboler i marginalen, utan synlig text, med tillgängligt namn (beslut 2026-12-24).
it('gissningen har ingen egen knapp utanför marginalen: den ritas bara när marginalsymbolen har öppnat den', () => {
  const props = { names: [], profiles: [], send: () => {} }
  expect(renderToStaticMarkup(<Gissning {...props} guess={guess(true)} open={false} />)).toBe('')
  expect(renderToStaticMarkup(<Gissning {...props} guess={guess(true)} open />)).toContain('gissning-val')
  expect(renderToStaticMarkup(<Gissning {...props} guess={guess(false)} open />)).toBe('')
})

it('Gissa-symbolen säger varför den är stängd när inga försök finns, utan synlig text', () => {
  const html = renderToStaticMarkup(<GissningarKnapp open={false} explanation="Inga försök kvar" />)
  expect(html).toContain('aria-label="Gissningar. Inga försök kvar"')
  expect(html).toContain('aria-disabled="true"')
  expect(text(html)).toBe('')
})

it('Spelbok är en konturritad symbol utan synlig text', () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  const fonster: { parent?: unknown } = {}
  fonster.parent = fonster
  vi.stubGlobal('window', fonster)
  const html = renderToStaticMarkup(<Spelbok rum="r" />)
  expect(html).toContain('aria-label="Spelbok"')
  expect(html).toContain('<svg class="icon"')
  expect(text(html)).toBe('')
  vi.unstubAllGlobals()
})

it('TV:n visar förstoringsglaset och brevet som symboler med namn, inte som knappar', () => {
  const html = renderToStaticMarkup(<TvSymboler />)
  expect(html).toContain('aria-label="Misstankar"')
  expect(html).toContain('aria-label="Gissning"')
  expect(html).not.toContain('<button')
  expect(text(html)).toBe('')
})

it('röd kant kommer med en prick och namnet säger varför, så att färgen aldrig är ensam signal', () => {
  const html = renderToStaticMarkup(<GissningarKnapp open titta="Gissningen har öppnat" />)
  expect(html).toContain('gissningar-titta')
  expect(html).toContain('class="titta-prick"')
  expect(html).toContain('aria-label="Gissningar. Gissningen har öppnat"')
  expect(renderToStaticMarkup(<GissningarKnapp open />)).not.toContain('titta')
})
