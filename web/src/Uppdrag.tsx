import type { Mission } from '@tomteland/shared'
import { Icon } from './Icon'
import { Lada } from './Lada'
import { Bild } from './Bild'
import { ReadAloud } from './ReadAloud'

// Spelarens egna uppdrag, i en låda längst ner till höger (#496). Ett ostartat uppdrag är bara en symbol.
// Ett startat visar texten och påminner om att någon annan ska se eller höra det.
export function Uppdrag({ missions = [], start }: { missions?: Mission[], start: (id: string) => void }) {
  return (
    <Lada name="uppdrag" side="right" label="Dina uppdrag" badge={<Icon name="mission" />} empty="Inga uppdrag">
      {missions.length > 0
        ? <ul className="uppdrag-lista">{missions.map(({ id, text, clip }, index) => (
          <li key={id}>
            {text === undefined
              ? <button type="button" className="uppdrag-symbol" aria-label={`Starta uppdrag ${index + 1}`} title={`Starta uppdrag ${index + 1}`} onClick={() => start(id)}>
                <Bild name="mission" />
              </button>
              : <>
                <p>{text}</p>
                <small>Gör det inför någon annan, så att hen ser eller hör det.</small>
                {clip && <ReadAloud clip={clip} />}
              </>}
          </li>
        ))}</ul>
        : undefined}
    </Lada>
  )
}
