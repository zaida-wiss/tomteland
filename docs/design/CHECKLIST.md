# Designkontroll före merge

Gäller varje ändring som syns på TV eller mobil. Regelverket är `docs/design/DESIGN_SYSTEM.md` (bindande). Avvikelser kräver ett beslut i `docs/DECISIONS.md`. Fyll i listan i PR-beskrivningen.

**Automatiskt (måste passera i `verify.yml`)**
- [ ] `e2e/a11y.spec.ts`: tillgängliga namn på alla knappar och bilder, giltiga ARIA-attribut, ingen knapp utan namn (axe-core).
- [ ] `e2e/tvframe.spec.ts`: TV:ns ram sitter på samma ställe genom hela spelet.
- [ ] Övriga e2e- och enhetstester.

**Manuellt (granskaren kryssar, och anger vad som inte kunde provas)**
- [ ] **Minimalt:** inte fler än en nivå-1-sak (kräver uppmärksamhet) samtidigt. Mitten är för spelet. En huvudknapp per skärm.
- [ ] **Symboler före text:** nya knappar är symboler med `aria-label`. Synlig text är kort.
- [ ] **Färgroller:** färger tagna ur rolltabellen. Färg är aldrig ensam bärare (symbol eller form finns).
- [ ] **Kontrast:** text minst 4,5:1 (stor text 3:1), ikoner och kanter minst 3:1. Räknat, inte gissat.
- [ ] **Tryckytor:** minst 24×24 px (WCAG), i praktiken mycket större. TV: stora ytor.
- [ ] **TV:** ramens delar på sina fasta platser, text och knappar inom säker yta (innersta 90 %).
- [ ] **Skroll:** det som rullar får minst två tredjedelar av skärmens höjd.
- [ ] **Rörelse:** respekterar `prefers-reduced-motion`. Rörelse är aldrig enda signalen.
- [ ] **Ljud:** allt som sägs finns även som text. Fungerar utan ljud.
- [ ] **Mobil och TV är två designer:** ändringen är kontrollerad mot rätt del av designsystemet.
- [ ] **Inga foton av riktiga människor** i repot.

## Spelkraven

De [fasta kraven](../../AGENTS.md#fasta-krav) 1–7 och hur de vaktas. Enhetstesterna körs i Verify på varje PR, webbläsartesterna (`e2e/`) till `dev` och `main`. [spelkrav.test.mjs](../../scripts/spelkrav.test.mjs) kräver att varje krav har en rad och att testfilerna finns.

| Krav | Gäller | Automatiskt | Kontrolleras för hand, och varför |
| --- | --- | --- | --- |
| 1 | Inga AI-anrop | `scripts/spelkrav.test.mjs`: bara godkända bibliotek och adresser | – |
| 2 | Sanningen låses, stannar på servern | `server/src/mystery.test.ts` | – |
| 3 | Kostnadsfri drift | – | Prisplanerna hos Vercel, Render och Atlas ligger utanför repot. Kontrolleras när [driften](../DRIFT.md) ändras. |
| 4 | Utan konto | `e2e/join.spec.ts` | – |
| 5 | Färg aldrig ensam signal | – | Ett test kan inte avgöra om en färg bär ett besked. Se ”Färgroller” ovan. |
| 6 | Tom skärm, inget lämna av misstag | `server/src/game.test.ts`: dubbla tryck kastar ingen ur spelet. `e2e/lamna.spec.ts`: klick och dubbeltryck lämnar aldrig spelet | Att skärmen är tom och att ett barns klick inte lämnar spelet bedöms på varje ny vy. |
| 7 | Tillgängligt, WCAG 2.2 AA | `e2e/a11y.spec.ts`, `e2e/contrast.spec.ts`, `e2e/inget-kapas.spec.ts` | axe körs nu i startsidan, foto-vyn (egen bild, redigerare, kamera), namnvyn, intro, charad, Would you rather, tidig gissning (runda 7), väntevyn, spelboken och finalen (#395). Testerna täcker inte alla AA-kriterier, och inte hur många knappar som väcker uppmärksamhet. |
