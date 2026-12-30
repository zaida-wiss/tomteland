// Orden som har en bild, web/public/rita/<id>.webp. Ett test fallerar tills listan stämmer med filerna.
// Id:t är ljudklippets utan ”rita-”: vardag-1 … vardag-216 och jul-1 … jul-100.
// Alla 316 ord har bild (web/public/rita/<id>.webp), klippta med scripts/klipp-ark.py.
export const PICTURED: readonly string[] = [
  ...Array.from({ length: 216 }, (_, i) => `vardag-${i + 1}`),
  ...Array.from({ length: 100 }, (_, i) => `jul-${i + 1}`)
]
