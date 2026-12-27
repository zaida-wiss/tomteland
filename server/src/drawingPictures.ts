// Orden som har en bild, web/public/rita/<id>.webp. Ett test fallerar tills listan stämmer med filerna.
// Id:t är ljudklippets utan ”rita-”: vardag-1 … vardag-200 och jul-1 … jul-100.
const range = (list: 'vardag' | 'jul', from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${list}-${from + i}`)

export const PICTURED: readonly string[] = [...range('vardag', 1, 32)]
