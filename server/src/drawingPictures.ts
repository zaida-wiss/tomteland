// Orden som har en bild, web/public/rita/<id>.webp. Ett test fallerar tills listan stämmer med filerna.
// Id:t är ljudklippets utan ”rita-”: vardag-1 … vardag-200 och jul-1 … jul-100.
// Inlagda ark, se scripts/klipp-ark.py. Ordet 1–200 är vardagsord, 201–300 julord, 16 per ark.
const SHEETS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 14]
const id = (word: number) => word <= 200 ? `vardag-${word}` : `jul-${word - 200}`

export const PICTURED: readonly string[] = SHEETS.flatMap(sheet => Array.from({ length: 16 }, (_, i) => id((sheet - 1) * 16 + i + 1)))
