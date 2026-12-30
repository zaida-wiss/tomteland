import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Hackar } from './Hackar'
import { FordelVal } from './Fordelar'

// #362: den som hackar står över och får bara veta vem. Lådan säger varför Tjuvknep inte går att använda.
const choices = [{ seat: 2, name: 'Glimma' }]

it('mobilen säger vem man hackar och hänvisar till TV:n', () => {
  const html = renderToStaticMarkup(<Hackar name="Glimma" />)
  expect(html).toContain('role="status"')
  expect(html).toContain('Du gör ett tjuvknep mot Glimma. Titta på TV:n.')
})

it.each([
  ['done', 'Du använder redan ett tjuvknep. Den här finns kvar.'],
  ['pointed', 'Du är utpekad och kan inte stå över.'],
  ['few', 'Minst två måste spela minispelet.']
] as const)('lådan säger varför Tjuvknep inte går att använda (%s)', (noHack, text) => {
  const html = renderToStaticMarkup(<FordelVal advantage={{ id: 'f', kind: 'hacker', price: 1 }} choices={choices} usable noHack={noHack} target={2}
    pick={() => {}} back={() => {}} use={() => {}} />)
  expect(html).toContain(text)
  expect(html.match(/<button[^>]*class="fordelar-anvand"[^>]*>/)![0]).toContain('disabled')
})
