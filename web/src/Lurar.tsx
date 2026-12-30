import { Icon } from './Icon'

// Alla samtal har samma lurar (#1283): grön lur svarar, röd liggande lur lägger på.
export function Lurar({ onAnswer }: { onAnswer: () => void }) {
  return (
    <div className="anonymous-call-buttons">
      <button type="button" className="call-decline" aria-label="Lägg på" disabled><Icon name="phone" /></button>
      <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}><Icon name="phone" /></button>
    </div>
  )
}

export function LaggPa({ onClick }: { onClick: () => void }) {
  return <button type="button" className="call-decline nasta" aria-label="Lägg på" onClick={onClick}><Icon name="phone" /></button>
}
