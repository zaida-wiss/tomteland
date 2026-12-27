import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { WyrMobile, WyrTv } from './Wyr'

// #919: fråga 2C har bilder till alla fem svar. Övriga frågor har inga än och ska se ut som förut.
const view = (questionId: string) => ({ question: 1, total: 8, questionId, text: 'Frågan', options: ['a', 'b', 'c', 'd', 'e'], stage: 'placing', answered: [], me: { buddy: 2, answered: false } }) as NonNullable<GameView['wyr']>
const tv = (id: string) => renderToStaticMarkup(<WyrTv wyr={view(id)} profiles={[]} />)
const mobile = (id: string) => renderToStaticMarkup(<WyrMobile wyr={view(id)} profiles={[]} names={['Kim', 'Alex']} mySeat={1} send={() => {}} next={() => {}} />)
const images = (html: string) => [...html.matchAll(/<img[^>]*>/g)].map(match => match[0])

it('TV och mobil visar bilden som hör till svarets nummer, som ren dekoration bredvid texten', () => {
  for (const html of [tv('2C'), mobile('2C')]) {
    const found = images(html)
    expect(found).toHaveLength(5)
    for (const image of found) expect(image).toContain('alt=""')
    // Mobilen blandar rutorna: bilden ska följa svaret, inte platsen.
    for (const [option, text] of ['a', 'b', 'c', 'd', 'e'].entries()) expect(html).toMatch(new RegExp(`2C-${option}\\.webp"(?:(?!<img).)*?>${text}<`))
  }
})

it('en fråga utan bilder visas utan bildtaggar och med texten kvar', () => {
  for (const html of [tv('2A'), mobile('2A')]) {
    expect(images(html)).toEqual([])
    expect(html).toContain('>e<')
  }
})
