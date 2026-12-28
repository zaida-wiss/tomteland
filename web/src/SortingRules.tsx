// Sorteringskampens regler som bilder med kort text (#520). De två sorterna är röda klot och gröna klossar:
// formen skiljer dem, så att färg aldrig är ensam signal.
const RED = '#e2574c'
const GREEN = '#58b368'
const INK = '#fff7db'

const ball = (x: number, y: number) => <circle cx={x} cy={y} r="6" fill={RED} stroke={INK} strokeWidth="1.5" />
const block = (x: number, y: number) => <rect x={x - 6} y={y - 6} width="12" height="12" fill={GREEN} stroke={INK} strokeWidth="1.5" />
const bowl = (x: number, y: number) => <path d={`M${x - 18} ${y}h36a18 14 0 0 1-36 0z`} fill="none" stroke={INK} strokeWidth="2.5" />
const arrow = (path: string) => <path d={path} fill="none" stroke={INK} strokeWidth="2.5" markerEnd="url(#sorting-arrow)" />

const Picture = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 100 70" aria-hidden="true">
    <defs><marker id="sorting-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l10 5-10 5z" fill={INK} /></marker></defs>
    {children}
  </svg>
)

const RULES = [
  { text: 'Flytta två bollar samtidigt, en i varje hand, så länge det går.', picture: <>{bowl(20, 46)}{bowl(80, 46)}{ball(20, 34)}{block(80, 34)}{arrow('M24 24Q45 2 68 22')}{arrow('M76 24Q55 12 32 28')}</> },
  // Överkryssat: bollen får inte gå från den ena handen till den andra.
  { text: 'Byt inte hand på samma boll under förflyttningen.', picture: <><text x="18" y="50" fontSize="30" textAnchor="middle">✋</text><text x="82" y="50" fontSize="30" textAnchor="middle">🤚</text>{ball(50, 40)}{arrow('M30 30Q50 14 68 28')}<path d="M36 14l28 44M64 14L36 58" stroke={RED} strokeWidth="5" /></> },
  { text: 'Du får korsa armarna.', picture: <><path d="M15 10L80 52M85 10L20 52" stroke={INK} strokeWidth="7" strokeLinecap="round" />{ball(84, 58)}{block(16, 58)}</> },
  { text: 'Om bara en boll återstår får du flytta den separat.', picture: <>{bowl(20, 46)}{bowl(80, 46)}{ball(20, 34)}{arrow('M24 24Q50 2 76 26')}</> },
]

export function SortingRules() {
  return (
    <ul className="sorteringskampen-regler" aria-label="Så gör ni">
      {RULES.map(rule => <li key={rule.text}><figure><Picture>{rule.picture}</Picture><figcaption>{rule.text}</figcaption></figure></li>)}
    </ul>
  )
}

/** Start och mål: innehållet i de två skålarna byter plats. */
export function SortingGoal() {
  const contents = (first: typeof ball, second: typeof ball, x: number) => <>{bowl(x, 34)}{bowl(x + 42, 34)}{first(x - 7, 26)}{first(x + 7, 26)}{second(x + 35, 26)}{second(x + 49, 26)}</>
  return (
    <div className="sorteringskampen-mal">
      <svg viewBox="0 0 220 56" role="img" aria-label="Start: klot till vänster och klossar till höger. Mål: tvärtom.">
        {contents(ball, block, 22)}
        <path d="M96 34h22" stroke={INK} strokeWidth="3" /><path d="M118 28l10 6-10 6z" fill={INK} />
        {contents(block, ball, 156)}
      </svg>
      <p>Byt plats på hela innehållet i skålarna. Snabbast korrekt genomförda byte vinner.</p>
    </div>
  )
}
