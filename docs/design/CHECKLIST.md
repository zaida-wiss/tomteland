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
- [ ] **Rörelse:** respekterar `prefers-reduced-motion`. Rörelse är aldrig enda signalen.
- [ ] **Ljud:** allt som sägs finns även som text. Fungerar utan ljud.
- [ ] **Mobil och TV är två designer:** ändringen är kontrollerad mot rätt del av designsystemet.
- [ ] **Inga foton av riktiga människor** i repot.
