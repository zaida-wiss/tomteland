import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { WyrMobile, WyrTv } from './Wyr'

// #919, #927, #933 och #939: frågorna 1A–5E, 6A, 6B, 6D, 6E och 7A–7E har bilder till alla fem svar. 6C och 8A–8E har inga än och ska se ut som förut.
const view = (questionId: string) => ({ question: 1, total: 8, questionId, text: 'Frågan', options: ['a', 'b', 'c', 'd', 'e'], stage: 'placing', answered: [], me: { buddy: 2, answered: false } }) as NonNullable<GameView['wyr']>
const tv = (id: string) => renderToStaticMarkup(<WyrTv wyr={view(id)} profiles={[]} />)
const mobile = (id: string) => renderToStaticMarkup(<WyrMobile wyr={view(id)} profiles={[]} names={['Kim', 'Alex']} mySeat={1} send={() => {}} next={() => {}} />)
const images = (html: string) => [...html.matchAll(/<img[^>]*>/g)].map(match => match[0])

it.each(['1A', '1B', '1C', '1D', '1E', '2A', '2B', '2C', '2D', '2E', '3A', '3B', '3C', '3D', '3E', '4A', '4B', '4C', '4D', '4E', '5A', '5B', '5C', '5D', '5E', '6A', '6B', '6D', '6E', '7A', '7B', '7C', '7D', '7E'])('%s: TV och mobil visar bilden som hör till svarets nummer, som ren dekoration bredvid texten', id => {
  for (const html of [tv(id), mobile(id)]) {
    const found = images(html)
    expect(found).toHaveLength(5)
    for (const image of found) expect(image).toContain('alt=""')
    // Mobilen blandar rutorna: bilden ska följa svaret, inte platsen.
    for (const [option, text] of ['a', 'b', 'c', 'd', 'e'].entries()) expect(html).toMatch(new RegExp(`${id}-${option}\\.webp"(?:(?!<img).)*?>${text}<`))
  }
})

it.each(['6C', '8A', '8B', '8C', '8D', '8E'])('%s: en fråga utan bilder visas utan bildtaggar och med texten kvar', id => {
  for (const html of [tv(id), mobile(id)]) {
    expect(images(html)).toEqual([])
    expect(html).toContain('>e<')
  }
})
