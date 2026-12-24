import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { PhotoEditor } from './PhotoEditor'

const photo = 'data:image/jpeg;base64,AAAA'
const nothing = () => {}

// #709
it('visar spelarens nuvarande bild, inte det slumpade ansiktet, när en ny ska tas', () => {
  const svg = renderToStaticMarkup(<PhotoEditor id="N01" photo={photo} save={nothing} cancel={nothing}/>)
  expect(svg).toContain(`href="${photo}"`)
  expect(svg).not.toContain('data-features')
})

it('visar exempelansiktet när spelaren inte har någon bild', () => {
  const svg = renderToStaticMarkup(<PhotoEditor id="N01" save={nothing} cancel={nothing}/>)
  expect(svg).toContain('data-features')
})
