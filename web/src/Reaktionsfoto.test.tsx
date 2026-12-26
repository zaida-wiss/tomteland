import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bildplats, type ZoomStage } from './Reaktionsfoto'

const shot = 'data:image/jpeg;base64,AAAA'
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
