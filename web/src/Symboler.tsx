import './symboler.css'

// Symbolerna i satsningen (#1093). De står alltid bredvid en text, så de är dolda för skärmläsaren.
const TUMME = 'M3.5 11H7v9H3.5ZM9 20v-9l3.5-7c1.6 0 2.6 1.2 2.2 2.9L14 10h4.6c1.3 0 2.2 1.2 1.9 2.4l-1.7 6.2c-.3.9-1 1.4-1.9 1.4Z'

// Tummen ligger i en rund platta med egen mörk kant, så att den syns även på en intryckt knapp.
export const Tumme = ({ upp }: { upp: boolean }) => (
  <svg className="symbol" data-symbol={upp ? 'tumme-upp' : 'tumme-ner'} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill={upp ? '#6fd07f' : '#ff6b5e'} stroke="#142c50" strokeWidth="1.5" />
    <path transform={upp ? 'translate(3.6 3.4) scale(.7)' : 'translate(3.6 20.6) scale(.7 -.7)'} d={TUMME} fill="#142c50" />
  </svg>
)

// Silvermynt med en tomte i mörkgrå konturer (#320).
export const MyntBild = () => <>
  <circle cx="12" cy="12" r="11" fill="#d5dade" stroke="#8b939b" strokeWidth="1.5" />
  <path d="M7 11.5Q8 5 14.5 5Q17 5.5 16.5 8Q17 10 17 11.5ZM6.5 11.5H17.5M8 11.5Q7.5 19 12 19.5Q16.5 19 16 11.5M10.3 14.6Q12 13.6 13.7 14.6" fill="none" stroke="#454d55" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
</>

export const Mynt = () => <svg className="symbol" data-symbol="mynt" viewBox="0 0 24 24" aria-hidden="true"><MyntBild /></svg>

// Överstruken peng = avstå. Strecket har en ljus och en mörk kant, så att det syns mot myntet och bakgrunden.
export const Avstar = () => (
  <svg className="symbol" data-symbol="avsta" viewBox="0 0 24 24" aria-hidden="true">
    <MyntBild />
    <path d="M3 21 21 3" stroke="#fff7db" strokeWidth="5" strokeLinecap="round" />
    <path d="M3 21 21 3" stroke="#142c50" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)
