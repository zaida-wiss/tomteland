import { expect, it } from 'vitest'
import { misstankbaraNissar } from './nisselista'

// #1217: misstankarna i spelboken visar alla nissar, också dem som ingen spelar.
const nissar = [{ id: 'N01', name: 'Kanel' }, { id: 'N02', name: 'Gran' }]

it('tar med varje nisse, med spelarens foto och det framkomna för den som spelas', () => {
  const framkommet = { 3: [{ text: 'Är granne med bagaren.' }] }
  expect(misstankbaraNissar(nissar, [{ seat: 3, id: 'N02', photo: 'foto' }], framkommet)).toEqual([
    { id: 'N01', namn: 'Kanel', framkommet: [] },
    { id: 'N02', namn: 'Gran', photo: 'foto', framkommet: framkommet[3] }
  ])
})

it('visar ingen utfällning innan något kan ha framkommit', () => {
  expect(misstankbaraNissar(nissar, []).map(n => n.framkommet)).toEqual([undefined, undefined])
})
