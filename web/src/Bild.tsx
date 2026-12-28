import type { Advantage } from '@tomteland/shared'
import './bild.css'

// Ett föremål för en fördel eller ett köp (#797). Namnet står alltid i text bredvid, så bilden är bara utsmyckning.
export const Bild = ({ name }: { name: Advantage['kind'] | 'call' | 'mission' }) =>
  <img className="fordel-bild" src={`/fordelar/${name}.webp`} alt="" />
