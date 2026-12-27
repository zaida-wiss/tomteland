// Uttal som talmotorn annars får fel. Bara det uppläsaren läser ändras, aldrig texten på skärmen.
// Ljudskriften står inom [[ ]] och kommer från samma system som Piper använder.
const UTTAL = {
  // Kön man står i, med hårt k. Utan detta läses ordet med sje-ljud.
  kön: 'kˈøːn'
}

export function uttal(text) {
  return text.replace(/\p{L}+/gu, ord => Object.hasOwn(UTTAL, ord.toLowerCase()) ? `[[${UTTAL[ord.toLowerCase()]}]]` : ord)
}
