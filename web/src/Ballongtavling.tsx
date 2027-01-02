import { ReadAloud } from './ReadAloud'
import './ballongtavling.css'

// Ballongtävlingen (#526): material, regler och säkerhet på TV:n före nedräkningen. Tidtagningen är Sorteringskampens.
// Texten läses upp av klippet berattare-ballong (server/src/narration.ts). Varningens källa står i minispelets spec.
export function BallongInstruktioner({ participants }: { participants: number }) {
  return (
    <div className="ballong">
      <p className="ballong-material">Ni behöver {participants} ballonger och {participants * 5} muggar. En ballong och 5 muggar var.</p>
      <div className="ballong-steg">
        <figure>
          <svg className="ballong-bild" viewBox="0 0 120 80" aria-hidden="true">
            {/* Ballongen är uppblåst i muggen och lyfter den till den andra sidan. */}
            <ellipse cx="35" cy="24" rx="19" ry="21" fill="#e4574c" />
            <path d="M22 40h26l-4 30H26Z" fill="#fff7db" />
            <path d="M62 36h40m-11-10 11 10-11 10" fill="none" stroke="#ffd36b" strokeWidth="5" />
          </svg>
          <figcaption>Blås upp ballongen i muggen så att muggen följer med. Flytta muggen med ballongen och bara med den.</figcaption>
        </figure>
        <figure>
          <svg className="ballong-bild" viewBox="0 0 120 80" aria-hidden="true">
            {/* Den tappade muggen ligger kvar, och härifrån fortsätter man. */}
            <path d="M24 46 54 40v32l-30-6Z" fill="#fff7db" />
            <ellipse cx="86" cy="24" rx="17" ry="19" fill="#e4574c" />
            <path d="M74 38 60 50m0-11v11h11" fill="none" stroke="#ffd36b" strokeWidth="5" />
            <path d="M10 76h100" stroke="#fff7db" strokeWidth="3" />
          </svg>
          <figcaption>Tappar du en mugg fortsätter du där den hamnade. Snabbast med alla fem muggarna vinner. Stoppa din tid på mobilen.</figcaption>
        </figure>
      </div>
      <p>Spelansvarig bestämmer banan. Den ska vara lika för alla. Ni kan komma överens om lättare regler för barnen, till exempel hälften av muggarna.</p>
      <p className="ballong-sakerhet"><span aria-hidden="true">⚠ </span>Var och en har sin egen ballong. Barn under 8 år kan kvävas av ballonger som inte är uppblåsta eller har gått sönder. Barn under 8 år ska ha en vuxen bredvid sig. Plocka bort trasiga ballonger direkt.</p>
      <ReadAloud clip="berattare-ballong" auto shared />
    </div>
  )
}
