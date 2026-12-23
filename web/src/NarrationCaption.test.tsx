import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { NarrationCaption } from './Narrator'

// #346: texten nere på skärmen. Hela texten finns för skärmläsare även när den skrivs ut.
it('visar berättarens text nere i bilden', () => {
  const html = renderToStaticMarkup(<NarrationCaption text="Välkomna till Tomteland." progress={1} />)
  expect(html).toContain('class="narration-caption"')
  expect(html).toContain('Välkomna till Tomteland.')
})
