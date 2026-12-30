import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { GissningsResultat, Lika, Vinnare } from './Gissning'
import { GissningsVal } from './GissningsVal'
import { Slutgissningar } from './Slutgissning'
import { NISSAR, NISSE_IDS } from '../../server/src/nisseTexter'

// Ägarens beslut 2026-12-30 (#1184): mysteriets vyer visar nissenamnet, och spelarens ansikte som en stor bild.
// Namnen kommer ur datan.
const nissar = NISSE_IDS.map(id => ({ id, name: NISSAR[id]!.namn }))
const name = (i: number) => nissar[i]!.name
const profiles = [{ seat: 1, id: 'N02', photo: 'data:spelare-ett' }, { seat: 2, id: 'N05', face: 'smile' as const }]
const names = [name(1), name(4)]
const ansikte = /class="mysterie-ansikte".*?data-nisse="N02" data-view="head".*?data:spelare-ett/

it('vinnaren, utslaget, gissningarnas utfall och förseglingarna visar spelarens ansikte vid namnet', () => {
  for (const html of [
    renderToStaticMarkup(<Vinnare winner={1} names={names} profiles={profiles} />),
    renderToStaticMarkup(<Lika tied={[1, 2]} names={names} profiles={profiles} />),
    renderToStaticMarkup(<GissningsResultat results={[{ seat: 1, correct: 2 }]} names={names} profiles={profiles} />),
    renderToStaticMarkup(<Slutgissningar final={{ closed: false, sealed: [1], waiting: [2] }} names={names} profiles={profiles} />)
  ]) {
    expect(html).toMatch(ansikte)
    expect(html).toContain(name(1))
  }
})

it('den valda misstänkta visas med ansiktet och nissenamnet', () => {
  const html = renderToStaticMarkup(<GissningsVal options={{ culprit: [...NISSE_IDS], item: [], place: [], motive: [] }}
    val={{ culprit: 'N02' }} change={() => {}} profiles={profiles} nissar={nissar}>{null}</GissningsVal>)
  expect(html).toContain('data-nisse="N02" data-view="head"')
  expect(html).toContain('data:spelare-ett')
  expect(html).toContain(name(1))
})
