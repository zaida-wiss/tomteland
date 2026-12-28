import { expect, it } from 'vitest'
import { MENU } from '../../server/src/mini'
import { SPEL } from './Meny'

// Utvecklingsvyns minispelsknappar byggs ur menyns namnlista. Den ska täcka varje byggt minispel.
it('har ett namn för varje byggt minispel', () => {
  expect(Object.keys(SPEL)).toEqual(MENU.map(item => item.id))
})
