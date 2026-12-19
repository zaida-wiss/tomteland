import { test, expect } from '@playwright/test'

// Spelboken mellan rundorna: privata anteckningar som bara finns i spelarens telefon.
test('anteckningar sparas i telefonen mellan rundorna och skickas aldrig till servern', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  const frames: string[] = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    phone.on('websocket', socket => socket.on('framesent', frame => frames.push(String(frame.payload))))
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  // Inte i introt: där tittar alla på alven.
  await expect(phones[0].getByRole('button', { name: /Spelbok/ })).toHaveCount(0)
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 1')

  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await phones[0].getByLabel('Mina anteckningar').fill('Bagaren luktade pepparkaka')
  await phones[0].reload()
  await expect(phones[0].getByTestId('phase')).toHaveText('Runda 1')
  await phones[0].getByRole('button', { name: /Spelbok/ }).click()
  await expect(phones[0].getByLabel('Mina anteckningar')).toHaveValue('Bagaren luktade pepparkaka')
  // Den andra telefonen ser aldrig anteckningen, och ingen text skickades till servern.
  await phones[1].getByRole('button', { name: /Spelbok/ }).click()
  await expect(phones[1].getByLabel('Mina anteckningar')).toHaveValue('')
  expect(frames.join('')).not.toContain('pepparkaka')
  for (const phone of phones) await phone.close()
})
