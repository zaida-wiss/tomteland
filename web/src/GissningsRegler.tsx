import './gissning.css'

// Reglerna i förväg (#129): visas på mobilen innan den första gissningen går att lämna.
export function GissningsRegler() {
  return (
    <section className="gissningsregler" aria-labelledby="gissningsregler-rubrik">
      <h3 id="gissningsregler-rubrik"><span aria-hidden="true">🔎</span> Så gissar du</h3>
      <ul>
        <li>Det är gratis. Efter sjätte minispelet kan du gissa, bara en gång före finalen.</li>
        <li>Gissar du fel då får du veta hur många som var rätt.</li>
        <li>Det kan ge dig ett försprång.</li>
        <li>I finalen får du inget svar.</li>
      </ul>
    </section>
  )
}
