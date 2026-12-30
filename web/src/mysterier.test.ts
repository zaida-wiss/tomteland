import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { narrationManuscript } from '../../server/src/narration'
import { sampleCatalogue } from '../../server/src/story-blocks'
import { MYSTERIER } from './mysterier'

const family = sampleCatalogue.packs.filter(pack => pack.tone === 'family')

it('TV:ns lista har samma mysterier och rubriker som servern, var och en med bild och uppläsning', () => {
  expect(MYSTERIER.map(m => [m.story, m.title])).toEqual(family.map(pack => [pack.story, pack.title]))
  for (const { story, title } of MYSTERIER) {
    expect(existsSync(new URL(`../public/mysterier/${story}.svg`, import.meta.url)), story).toBe(true)
    expect(narrationManuscript()[`berattare-rubrik-${story}`]).toBe(title)
  }
})

it('ägarens startbilder finns inlagda', () => {
  for (const story of ['disappearance', 'ishal', 'morotsnasa', 'grot', 'skaggkam', 'skumtomtar', 'etiketter', 'julkulor', 'russin', 'snurra', 'mustasch',
    'snobollar', 'noter', 'karameller', 'julbock', 'kalke', 'stovel', 'onskelista', 'gokur', 'kalsonger', 'pip', 'brev']) {
    expect(existsSync(new URL(`../public/mysterier/${story}.webp`, import.meta.url)), story).toBe(true)
  }
})
