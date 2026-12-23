import type { Advantage } from '@tomteland/shared'
import { Icon } from './Icon'
import { Lada } from './Lada'

const NAMES: Record<Advantage['kind'], string> = {
  reveal: 'Avslöja uppdrag', peek: 'Tjuvkika', pass: 'Friköp', hacker: 'Hacker', point: 'Peka ut'
}

// Spelarens egna fördelar i en låda längst ner till vänster (#449).
export function Fordelar({ advantages = [] }: { advantages?: Advantage[] }) {
  return (
    <Lada name="fordelar" side="left" label="Dina fördelar" empty="Inga fördelar">
      {advantages.length > 0
        ? <ul>{advantages.map(({ id, kind }) => <li key={id}><Icon name={kind} />{NAMES[kind]}</li>)}</ul>
        : undefined}
    </Lada>
  )
}
