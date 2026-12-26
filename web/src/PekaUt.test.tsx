import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { PekaUtMobil, PekaUtTv } from './PekaUt'
import { FordelVal } from './Fordelar'

// #493: TV:n visar Peka ut stort med symbol och text, och sedan namnet. Texten bär betydelsen.
const names = ['Glimma', 'Pontus', 'Nisse Nord']
const choices = names.map((name, index) => ({ seat: index + 1, name }))

it('TV:n visar Peka ut med symbol, sedan den valdas namn, eller att ingen valdes', () => {
  const tv = (pointing: Parameters<typeof PekaUtTv>[0]['pointing']) => renderToStaticMarkup(<PekaUtTv pointing={pointing} names={names} />)
  expect(tv({ by: 1 })).toMatch(/<svg[^>]*class="icon".*Peka ut/)
  expect(tv({ by: 1, target: 2 })).toContain('Pontus gör uppgiften')
  expect(tv({ by: 1, cancelled: true })).toContain('Ingen valdes')
})

it('den som använde fördelen väljer, den utpekade får veta det, och de andra ser inget', () => {
  const mobile = (pointing: Parameters<typeof PekaUtMobil>[0]['pointing']) =>
    renderToStaticMarkup(<PekaUtMobil pointing={pointing} choices={choices} choose={() => {}} />)
  expect(mobile({ by: 1, choices: [1, 2, 3] })).toContain('Vem ska göra uppgiften?')
  expect(mobile({ by: 1, choices: [1, 2, 3] })).toContain('Nisse Nord')
  expect(mobile({ by: 1, target: 2, you: true })).toContain('Du har blivit utpekad')
  expect(mobile({ by: 1, target: 2 })).toBe('')
})

it.each([['taken', 'Någon annan har redan använt Peka ut'], ['game', 'Går att använda före julcharader']] as const)('lådan säger varför Peka ut inte går att använda (%s)', (noPoint, text) => {
  const html = renderToStaticMarkup(<FordelVal advantage={{ id: 'f', kind: 'point', price: 1 }} choices={choices} usable noPoint={noPoint}
    pick={() => {}} back={() => {}} use={() => {}} />)
  expect(html).toContain(text)
  expect(html).toMatch(/class="fordelar-anvand"[^>]*disabled/)
})
