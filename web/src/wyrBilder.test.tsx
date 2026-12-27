import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { WyrMobile, WyrTv } from './Wyr'

// #919, #927, #933 och #939: alla 40 frågorna (1A–8E) har bilder till alla fem svar. En fråga utanför dem ska visas utan bild.
const alla = ['1', '2', '3', '4', '5', '6', '7', '8'].flatMap(grupp => ['A', 'B', 'C', 'D', 'E'].map(variant => grupp + variant))
const view = (questionId: string) => ({ question: 1, total: 8, questionId, text: 'Frågan', options: ['a', 'b', 'c', 'd', 'e'], stage: 'placing', answered: [], me: { buddy: 2, answered: false } }) as NonNullable<GameView['wyr']>
const tv = (id: string) => renderToStaticMarkup(<WyrTv wyr={view(id)} profiles={[]} />)
const mobile = (id: string) => renderToStaticMarkup(<WyrMobile wyr={view(id)} profiles={[]} names={['Kim', 'Alex']} mySeat={1} send={() => {}} next={() => {}} />)
const images = (html: string) => [...html.matchAll(/<img[^>]*>/g)].map(match => match[0])

it.each(alla)('%s: TV och mobil visar bilden som hör till svarets nummer, som ren dekoration bredvid texten', id => {
  for (const html of [tv(id), mobile(id)]) {
    const found = images(html)
    expect(found).toHaveLength(5)
    for (const image of found) expect(image).toContain('alt=""')
    // Mobilen blandar rutorna: bilden ska följa svaret, inte platsen.
    for (const [option, text] of ['a', 'b', 'c', 'd', 'e'].entries()) expect(html).toMatch(new RegExp(`${id}-${option}\\.webp"(?:(?!<img).)*?>${text}<`))
  }
})

it('en fråga utan bilder visas utan bildtaggar och med texten kvar', () => {
  for (const html of [tv('9A'), mobile('9A')]) {
    expect(images(html)).toEqual([])
    expect(html).toContain('>e<')
  }
})
