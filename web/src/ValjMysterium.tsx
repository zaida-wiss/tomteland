import { useState } from 'react'
import { Icon } from './Icon'
import { MYSTERIER } from './mysterier'
import { ReadAloud } from './ReadAloud'
import './valj-mysterium.css'

/** Hela spelet börjar med att välja mysterium (#1277). Rubrik och bild syns för alla innan det startar. */
export function ValjMysterium({ chosen, start, back }: { chosen?: string, start: (story: string) => void, back: () => void }) {
  const [story, setStory] = useState(chosen)
  const picked = MYSTERIER.find(m => m.story === story)
  return (
    <div className="valj-mysterium" role="dialog" aria-modal="true" aria-label="Välj mysterium">
      <button type="button" className="byt" onClick={() => picked ? setStory(undefined) : back()}
        aria-label={picked ? 'Byt mysterium' : 'Tillbaka'} title={picked ? 'Byt mysterium' : 'Tillbaka'}><Icon name="back" /></button>
      {picked ? (
        <div className="valt">
          <img src={`/mysterier/${picked.story}.svg`} alt="" />
          <h2>{picked.title}</h2>
          <ReadAloud key={picked.story} clip={`berattare-rubrik-${picked.story}`} shared />
          <button type="button" className="nasta" onClick={() => start(picked.story)}>Starta</button>
        </div>
      ) : (
        <>
          <h2>Välj mysterium</h2>
          <ul>
            {MYSTERIER.map(m => (
              <li key={m.story}>
                <button type="button" onClick={() => setStory(m.story)}>
                  <img src={`/mysterier/${m.story}.svg`} alt="" />
                  <span>{m.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
