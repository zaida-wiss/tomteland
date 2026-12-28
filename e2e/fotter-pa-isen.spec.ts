import { test, expect } from '@playwright/test'

// #1207: nissen på banan är en bild av ryggen. Står det tomrum under fötterna i filen svävar nissen ovanför isen.
test('alla 30 nissar har fötterna längst ner i sin baksidesbild', async ({ page }) => {
  await page.goto('/?prova=skridskor')
  const tomt = await page.evaluate(async () => {
    const result: string[] = []
    for (let i = 1; i <= 30; i++) {
      const id = 'N' + String(i).padStart(2, '0')
      const img = new Image()
      img.src = `/nissar/bak/${id}.webp`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const context = canvas.getContext('2d')!
      context.drawImage(img, 0, 0)
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      let row = canvas.height - 1
      while (row > 0 && !Array.from({ length: canvas.width }, (_, x) => pixels[(row * canvas.width + x) * 4 + 3]!).some(a => a > 40)) row--
      const under = (canvas.height - 1 - row) / canvas.height
      if (under > .005) result.push(`${id}: ${(under * 100).toFixed(1)} %`)
    }
    return result
  })
  expect(tomt).toEqual([])
})
