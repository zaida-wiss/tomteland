import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bildplats, Bildrad, ReaktionTv, type ZoomStage } from './Reaktionsfoto'

const shot = 'data:image/jpeg;base64,AAAA'
const other = 'data:image/jpeg;base64,BBBB'
const none = { current: null }
const stage = {} as ZoomStage
const nothing = () => {}

// #833: den tagna bilden tar kamerabildens plats. Kameran syns inte samtidigt.
it('visar kamerabilden när ingen bild är tagen', () => {
  const markup = renderToStaticMarkup(<Bildplats video={none} preview={none} stage={stage} onLoaded={nothing} />)
  expect(markup).toContain('<canvas')
  expect(markup).not.toContain('<img')
})

it('visar den tagna bilden på kamerabildens plats i stället för kameran', () => {
  const markup = renderToStaticMarkup(<Bildplats photo={shot} video={none} preview={none} stage={stage} onLoaded={nothing} />)
  expect(markup).toContain(`src="${shot}"`)
  expect(markup).not.toContain('<canvas')
})

// #833: flera bilder per fras. Raden under kamerabilden visar alla, och den som visas stort är markerad.
it('visar alla tagna bilder i en rad under kamerabilden, med den valda markerad', () => {
  const markup = renderToStaticMarkup(<Bildrad photos={[shot, other]} chosen={1} onPick={nothing} />)
  expect(markup).toContain('role="group"')
  expect(markup.match(/<button/g)).toHaveLength(2)
  expect(markup.indexOf(`src="${shot}"`)).toBeLessThan(markup.indexOf(`src="${other}"`))
  expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1)
})

it('visar ingen rad när ingen bild är tagen', () => {
  expect(renderToStaticMarkup(<Bildrad photos={[]} chosen={0} onPick={nothing} />)).toBe('')
})

// #929: frasen på TV:n går att få uppläst.
it('TV:n har en ljudknapp vid frasen', () => {
  const markup = renderToStaticMarkup(<ReaktionTv reaction={{ stage: 'countdown', phrase: 'En fras', clip: 'reaktion-1', remaining: 10000 }} fetchPhotos={async () => []} />)
  expect(markup).toContain('aria-label="Läs upp"')
})
