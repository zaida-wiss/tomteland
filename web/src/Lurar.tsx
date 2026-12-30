import { Icon } from './Icon'
import { ReadAloud } from './ReadAloud'

// Alla samtal har samma lurar (#1283): grön lur svarar, röd liggande lur lägger på.
export function Lurar({ onAnswer }: { onAnswer: () => void }) {
  return (<>
    {/* #1230: vid svara-knappen väljer man själv, hörlurar eller lägre volym. Ingen hemlighet, så hörlurstipset behövs inte. */}
    <div className="call-horlurar">
      <p>Ta på dig hörlurar eller sänk volymen</p>
      <ReadAloud clip="samtal-horlurar" name="Läs upp uppmaningen" shared />
    </div>
    <div className="anonymous-call-buttons">
      <button type="button" className="call-decline" aria-label="Lägg på" disabled><Icon name="phone" /></button>
      <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}><Icon name="phone" /></button>
    </div>
  </>)
}

export function LaggPa({ onClick }: { onClick: () => void }) {
  return <button type="button" className="call-decline nasta" aria-label="Lägg på" onClick={onClick}><Icon name="phone" /></button>
}
