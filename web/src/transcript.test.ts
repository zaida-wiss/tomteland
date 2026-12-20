import { expect, it } from 'vitest'
import { visibleText } from './Narrator'

// Testgräns: visibleText(text, andel) avgör hur mycket av texten som är utskriven medan alven pratar.
it('texten fylls på med klippets framsteg och är hel när klippet är slut', () => {
  const text = 'Välkomna till Tomteland.'
  expect(visibleText(text, 0)).toBe('')
  expect(visibleText(text, 0.5)).toBe('Välkomna til')
  expect(visibleText(text, 1)).toBe(text)
  expect(visibleText(text, 7)).toBe(text)
  expect(visibleText(text, -1)).toBe('')
})
