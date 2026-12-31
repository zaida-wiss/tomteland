// Gissningens alternativ är en kopia ur misstankeboken (#1366): mest misstänkt först, bortkryssade visas inte.
import type { GameView } from '@tomteland/shared'
import { sortera, type Kategori, type misstankar } from './misstankar'
import { elfName, type Val } from './gissningstext'
import { caption } from './Valslista'

type Options = NonNullable<GameView['guess']>['options']

// Är allt i en kategori bortkryssat visas hela kategorin, så att ingen fastnar.
export function urBoken(options: Options, bok: ReturnType<typeof misstankar>, nissar?: GameView['nissar']): Options {
  const del = <T extends string>(kategori: Kategori, varden: T[]): T[] => {
    // Bokens grader ligger i samma ordning som alternativen.
    const grader = bok.las(varden.length, kategori)
    const namn = varden.map(varde => kategori === 'culprit' ? elfName(varde, nissar) : kategori === 'item' ? varde : caption(varde))
    const ordning = sortera(namn, grader)
    const kvar = ordning.filter(plats => grader[plats] !== 0)
    return (kvar.length ? kvar : ordning).map(plats => varden[plats]!)
  }
  return {
    culprit: del('culprit', options.culprit), item: del('item', options.item),
    place: del('place', options.place), motive: del('motive', options.motive)
  }
}

/** Ett val som har kryssats bort i boken sedan det gjordes gäller inte längre. */
export function kvarValda(val: Val, options: Options): Val {
  return Object.fromEntries(Object.entries(val).filter(([falt, varde]) => (options[falt as Kategori] as string[]).includes(varde)))
}
