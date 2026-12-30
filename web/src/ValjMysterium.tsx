import { useState } from 'react'
import { Icon } from './Icon'
import { MYSTERIER } from './mysterier'
import { ReadAloud } from './ReadAloud'
import './valj-mysterium.css'

/** Ägarens bild heter `public/mysterier/<namn>.webp`: det räcker att lägga dit filen. Saknas den visas platshållaren. */
export const platshallare = (story: string) => ({ currentTarget }: { currentTarget: { src: string } }) => {
  if (!currentTarget.src.endsWith('.svg')) currentTarget.src = `/mysterier/${story}.svg`
}
const Bild = ({ story }: { story: string }) => <img src={`/mysterier/${story}.webp`} alt="" onError={platshallare(story)} />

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
          <Bild key={picked.story} story={picked.story} />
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
                  <Bild story={m.story} />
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
