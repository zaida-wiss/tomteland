import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { MinigameView } from '@tomteland/shared'
import { Charades } from './Charades'

const none = () => undefined
const round: MinigameView = {
  actor: 1, countdown: 0, reading: 0, remaining: 30000, finished: false,
  teams: [[1, 2], [3, 4]], scores: [2, 2], turn: 1, turns: 2
}
const html = (extra: Partial<MinigameView>) => renderToStaticMarkup(
  <Charades round={{ ...round, ...extra }} tv award={none} protest={none} vote={none} />)

// #511: omgångarna i ett utslag märks, så att alla förstår varför spelet fortsätter.
it('märker omgångarna i ett utslag', () => {
  expect(html({ playoff: [1, 2] })).toContain('Utslag · Omgång 1 av 2')
  expect(html({})).not.toContain('Utslag')
})
