// #834, väntevyn: bekräftelsen på att svaret är skickat och vart man ska titta (#986). Liten text på bakgrunden, ingen knapp.
export function Vantevy({ skickat = 'Ditt svar är inskickat', detalj }: { skickat?: string, detalj?: string }) {
  return (
    <div className="vantevy" role="status">
      <p><span aria-hidden="true">✓</span> {skickat}</p>
      {detalj && <p>{detalj}</p>}
      <p>Titta på TV:n.</p>
    </div>
  )
}
