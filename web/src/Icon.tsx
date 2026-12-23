// Ritade symboler. CSS-klassen icon ger linjestilen, TV:ns värdrad har sin egen.
const icons = {
  sound: 'M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12',
  muted: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  skip: 'M5 5v14l11-7Zm14 0v14',
  restart: 'M4 4v6h6M4.5 10a8 8 0 1 1 0 5',
  stop: 'M6 6h12v12H6Z',
  leave: 'M14 4H5v16h9M10 12h11m-4-4 4 4-4 4',
  close: 'M6 6l12 12M18 6 6 18',
  back: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3'
}
export const Icon = ({ name }: { name: keyof typeof icons }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>

// Sekundär åtgärd i ett moment: en symbol med tillgängligt namn, ingen synlig text (#289).
export function SymbolButton({ name, glyph, label, className, onClick }: { name?: keyof typeof icons, glyph?: string, label: string, className?: string, onClick?: () => void }) {
  return (
    <button type="button" className={'symbol-button ' + (className ?? '')} aria-label={label} title={label} onClick={onClick}>
      {name ? <Icon name={name} /> : <span aria-hidden="true">{glyph}</span>}
    </button>
  )
}
