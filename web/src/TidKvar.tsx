// Tiden som är kvar skrivs likadant i alla moment (#1283): ⌛, tiden och ordet ”kvar”. Under en minut i sekunder.
export function TidKvar({ seconds }: { seconds: number }) {
  const tid = seconds < 60 ? `${seconds} sekunder` : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  return <span role="timer" className="tid-kvar"><span aria-hidden="true">⌛</span> {`${tid} kvar`}</span>
}
