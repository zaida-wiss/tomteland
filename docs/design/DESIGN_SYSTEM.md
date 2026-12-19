# Designsystem – Tomteland

Utkast, 2026-12-19. Bygger på ägarens referensbilder (`docs/design/referens/`) och godkända beslut i `docs/DECISIONS.md` (konststil, symboler och ren spelplan, ram, berättaren). Senaste uttryckliga beslut gäller. Det som står under ”Att bekräfta” är mitt förslag, inte beslut.

## Stil
- **Tecknad på ett verklighetstroget sätt**, genom hela spelet: TV, mobiler, nissar, bakgrunder, skyltar och minispel. Ingen blandning med annan stil. (Beslut.)
- **Symboler före text.** Synlig text är kort. Varje symbol har ett tillgängligt namn (`aria-label`) och går att förstå utan färg. (Beslut.)
- **Ren spelplan.** Få element, stora tydliga ytor, mycket luft. (Beslut.)
- Reducerad rörelse respekteras (`prefers-reduced-motion`).

## Färger
Paletten i `docs/specs/UI_SPEC.md` behålls, den passar referensbilderna: julröd `#8B1E20`, grangrön `#234B35`, guld `#D4A64A`, trä `#59351F`, pergament `#F3DEB3`, vinternatt `#142C50`. Bakgrund: nattblå vinterkväll med snö och varma lyktor.

Skillnad mot tidigare beslut: UI_SPEC säger ”varm 3D-sagostil”. Ägarens senaste beslut är ”tecknad och verklighetstrogen” och referensbilderna visar mjukt målade figurer. Det senare gäller. Paletten gäller fortfarande.

## TV: fast ram (på samma ställe genom hela spelet)
Ramen byter aldrig plats mellan lobby, intro, rundor och final. Bara innehållet i mitten byts.

| Plats | Del | Innehåll |
|---|---|---|
| Uppe till vänster | Rundmärke | ”Runda 3 av 5” (liten röd skylt) |
| Uppe i mitten | Titelskylt | Spelets eller minispelets namn, med en rad instruktion på pergament |
| Uppe till höger | TV:ns val | ⏸/▶ ⏭ ↻ ⏹ 🔊, diskret |
| Höger | Spelarpanel | Porträtt, namn, grön/röd cirkel för anslutning, 🪙-siffra för tomtepengar |
| Nere till vänster | Berättaren | Alven. Står fast hela spelet. |
| Mitten | Innehåll | Berättelse, minispel, nedräkning, val |

Ram: tecknat trä med guldkant, snö på kanterna, lyktor i hörnen, pergamentskyltar för text, runda guldramar runt nissarna.

## Mobil
Samma stil, men ingen fast spelarpanel. Titelskylt uppe, bakåtpil uppe till vänster, stora gröna knappar med ikon, en tydlig huvudknapp längst ned (till exempel ”Jag är redo”). Egen nisse visas stor. (Ur den mobilbild som ägaren visade; den är inte sparad i repot eftersom den innehåller ett foto.)

## Symboler (förslag)
▶ fortsätt · ⏸ pausa · ⏭ hoppa över · ↻ börja om · ⏹ avsluta · 🔊/🔇 ljud · 🪙 tomtepeng · ✓ redo · ⌛ väntar · 📷 egen bild · 🎲 slumpa namn · 👍/👎 röst · ✋ protest.
Tomtepengar, rundor och status visas som symbol + siffra. Egna ikoner ritas i samma tecknade stil när bildbiblioteket finns.

## Figurer
- **Nissarna**: 30 figurer enligt `docs/design/CHARACTERS.md`, i runda guldramar.
- **Berättaren**: en alv som inte bor i Tomtebyn och bara berättar om vad som händer där. Tills vidare en enkel tecknad alv (SVG) som syns nere till vänster. Målad, rörlig version tas fram av ägaren eller en tecknare och läggs in som bildfiler eller loopad film.

## Att bekräfta
- Vilka minispel och vyer som får egna titelskyltar och bakgrundsbilder.
- Typsnitt: referensbilderna har en kraftig serif med skuggad guldtext. Förslag: Georgia/serif tills ett fritt typsnitt valts.
- Om tomtepengar ska visas i spelarpanelen under hela spelet eller bara mellan rundorna.

## Genomförande
Delas upp i små ärenden, se ärende #49.
