// Ritade symboler. CSS-klassen icon ger linjestilen, TV:ns värdrad har sin egen.
const icons = {
  sound: 'M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12',
  muted: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  skip: 'M5 5v14l11-7Zm14 0v14',
  restart: 'M4 4v6h6M4.5 10a8 8 0 1 1 0 5',
  stop: 'M6 6h12v12H6Z',
  leave: 'M14 4H5v16h9M10 12h11m-4-4 4 4-4 4'
}
export const Icon = ({ name }: { name: keyof typeof icons }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>
