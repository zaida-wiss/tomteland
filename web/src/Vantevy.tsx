// #834, väntevyn: bekräftelsen på att svaret är skickat och vad spelaren väntar på. Liten text på bakgrunden, ingen knapp.
export function Vantevy({ skickat, vantar = 'Väntar på de andra' }: { skickat: string, vantar?: string }) {
  return (
    <div className="vantevy" role="status">
      <p><span aria-hidden="true">✓</span> {skickat}</p>
      <p><span aria-hidden="true">⌛</span> {vantar}</p>
    </div>
  )
}
