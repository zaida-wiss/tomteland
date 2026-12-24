import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { SakerPaDetMobil, SakerPaDetTv } from './SakerPaDet'

type Bet = NonNullable<GameView['bet']>
const names = ['Kanel', 'Snöa']
const challenge = { text: 'Säg 5 djur', seconds: 30, hold: false }
const mine = (bet: Partial<Bet>) => renderToStaticMarkup(
  <SakerPaDetMobil bet={{ stage: 'ready', actor: 1, challenge, mine: true, ...bet }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} />)
const tv = (bet: Partial<Bet>) => renderToStaticMarkup(<SakerPaDetTv bet={{ stage: 'ready', actor: 1, challenge, ...bet }} names={names} />)

it('TV:n visar vem, utmaningen och tiden, och en klocka när den går', () => {
  expect(tv({})).toMatch(/Kanel.*Säg 5 djur.*30 sekunder/s)
  expect(tv({})).not.toContain('role="timer"')
  expect(tv({ stage: 'running', remaining: 20000 })).toMatch(/role="timer"[^>]*>20</)
})

it('en sång har ingen klocka och ingen tid', () => {
  const song = { text: 'Sjung en julsång', seconds: null, hold: false }
  expect(tv({ challenge: song, stage: 'running' })).not.toMatch(/timer|sekund|minut/)
  expect(tv({ challenge: song })).not.toMatch(/sekund|minut/)
})

it('mobilen har en enda knapp: Starta klockan, sedan Stopp eller Jag missade', () => {
  for (const [bet, name] of [[{}, 'Starta klockan'], [{ stage: 'running' }, 'Stopp'], [{ stage: 'running', challenge: { ...challenge, hold: true } }, 'Jag missade']] as const) {
    const html = mine(bet)
    expect(html.match(/<button/g)).toHaveLength(1)
    expect(html).toContain('>' + name + '</button>')
    expect(html).toContain('Säg 5 djur')
  }
})

it('den som inte är på tur tittar på TV:n, utan utmaning och knapp', () => {
  const html = mine({ mine: false, challenge: undefined })
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toMatch(/<button|Säg 5 djur/)
})

it('resultatet säger med tecken och text om utmaningen klarades', () => {
  expect(tv({ stage: 'result', cleared: true, reward: 50 })).toMatch(/✓.*Klarad.*50 tomtepengar/s)
  expect(tv({ stage: 'result', cleared: false, reward: 0 })).toMatch(/✗.*Inte klarad/s)
  expect(mine({ stage: 'result', cleared: true, reward: 50 })).not.toContain('<button')
})

it('säger klart när alla har gjort sin utmaning', () => {
  expect(tv({ stage: 'done', actor: undefined, challenge: undefined })).toContain('Klart!')
})
