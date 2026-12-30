// Ritade symboler. CSS-klassen icon ger linjestilen, TV:ns värdrad har sin egen.
const icons = {
  // Starta kameran (#1302).
  camera: 'M3 8h4l2-3h6l2 3h4v11H3Zm6 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  // Valen före ett spel (#1288): två figurer.
  people: 'M9 5a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6m2 3c2 1 3 3 3 5',
  // TV-kontrollen (#1213): en fjärrkontroll.
  remote: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4ZM10 14h.5m3 0h.5m-4 4h.5m3 0h.5',
  sound: 'M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12',
  muted: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  skip: 'M5 5v14l11-7Zm14 0v14',
  swap: 'M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4',
  restart: 'M4 4v6h6M4.5 10a8 8 0 1 1 0 5',
  stop: 'M6 6h12v12H6Z',
  // Stoppa en nisses tid (#518). Får inte se ut som ”Avsluta spelet”.
  stopwatch: 'M12 6a8 8 0 1 0 0 16 8 8 0 1 0 0-16Zm0 4v4l3 2M9 2h6',
  leave: 'M14 4H5v16h9M10 12h11m-4-4 4 4-4 4',
  phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1Z',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  up: 'm5 15 7-7 7 7',
  down: 'm5 9 7 7 7-7',
  // Fördelarna (#449): öppnat brev, öga, utgång ur ringen, dubbla mynt och pekande hand.
  reveal: 'M4 10v10h16V10l-8-6Zm0 0 8 6 8-6',
  peek: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  pass: 'M13 5a8 8 0 1 0 0 14M9 12h12m-4-4 4 4-4 4',
  hacker: 'M3 9a6 6 0 1 0 12 0A6 6 0 1 0 3 9Zm14 0a6 6 0 1 1-8 8',
  // Uppdragen (#496): en lapp med rader.
  mission: 'M7 3h10v18H7Zm2 5h6M9 12h6M9 16h4',
  // Använd en köpt fördel (#632): en bock.
  use: 'M5 12.5 10 17.5 19 7',
  // Misstänkt (#324): förstoringsglas.
  suspect: 'M10 4a6 6 0 1 0 0 12 6 6 0 1 0 0-12Zm4.5 10.5L20 20',
  // Marginalen (#441): detektivboken.
  book: 'M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1Zm0 0v14',
  // Informationen om pågående steg (#445).
  info: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm9-1v6m0-10v.5',
  // Gissningsikonen (beslut 2026-12-23): låst före sjätte minispelet, öppet lås efter.
  lock: 'M6 11h12v10H6Zm3 0V7a3 3 0 0 1 6 0v4',
  unlock: 'M6 11h12v10H6Zm3 0V7a3 3 0 0 1 6-1',
  point: 'M9 12V4.5a1.5 1.5 0 0 1 3 0V10l5.5 1.2a2 2 0 0 1 1.5 2.3L18 20H10l-5-6a1.6 1.6 0 0 1 2.4-2Z'
}
export const Icon = ({ name }: { name: keyof typeof icons }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>

// Sekundär åtgärd i ett moment: en symbol med tillgängligt namn, ingen synlig text (#289).
export function SymbolButton({ name, glyph, label, className, onClick, expanded, disabled }: { name?: keyof typeof icons, glyph?: string, label: string, className?: string, onClick?: () => void, expanded?: boolean, disabled?: boolean }) {
  return (
    <button type="button" className={'symbol-button ' + (className ?? '')} aria-label={label} title={label} aria-expanded={expanded} disabled={disabled} onClick={onClick}>
      {name ? <Icon name={name} /> : <span aria-hidden="true">{glyph}</span>}
    </button>
  )
}
