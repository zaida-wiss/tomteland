# Tomteland – GAME_SPEC
Gemensamma krav gäller för alla [delspecifikationer](docs/specs/).
Se [beslut och kända avvikelser](docs/DECISIONS.md) och [ordlistan](GLOSSARY.md).

## Specifikationshierarki och spårbarhet

Senaste godkända beslut gäller. Uppdatera grundspecifikationen och berörda detaljer tillsammans.
Knyt ärenden och acceptanskriterier till kraven. Lös konflikter före implementation och kontrollera spårbarheten inför merge.

## Mål och omfattning
Kontofritt socialt julmysterium i webbläsaren, gemensam TV och privata mobiler/surfplattor. MVP 2–30 spelare (beslut 2026-12-20), 30 färdigdesignade spelarnissar. Mys, humor, intresse, glädje och detektivkänsla. Kostnadsfri drift och inga AI-anrop i spelläge.

## Session och flöde
Välj spel på startsidan. Varje nytt spel får ett eget rum med unikt spelnummer. Anslut via spelnummer, QR eller länk. Hela spelet är barnvänligt (beslut 2026-12-22): det startar alltid med den barnvänliga tonen och inget val av jargong visas (se [senare](docs/SENARE.md)). Före lobbyn tar man ett frivilligt foto (eller använder en förvald profil), skriver namn, väljer vuxen eller barn och väljer en unik nisse, och får ett nissenamn, som [följer kroppen](docs/specs/NISSAR_SPEC.md#nissenamnet-följer-kroppen-beslut-2026-12-28-1151) (beslut 2026-12-26, se [anslutningen](docs/specs/NISSAR_SPEC.md#anslutningen-beslut-2026-12-26-892)). Efter portalen väljer den som styr TV:n **Hela spelet** eller **Bara minispel**, och valet låses för kvällen ([två lägen](docs/specs/SPELORDNING_SPEC.md#två-lägen-efter-portalen-beslut-2026-12-25-816)). Hela spelet börjar med att [välja mysterium](docs/specs/MYSTERY_SPEC.md#välj-mysterium-ägaren-2026-12-30-1277). Varje nisse har roll, hem och relationer. Det lekfulla situationsquizet är Would you rather, första minispelet. Introduktion, tio platser med ett minispel var, final; ingen vald speltid. De tio minispelen ersätter de fem huvudrundorna (beslut 2026-12-20). Första platsen är torget i byn och har minispelet Would you rather; övriga platsers ordning och minispel slumpas, alla tio minispel är olika. Gemensam julig upptakt; första minispelet introducerar byn, relationer och minispel; en slumpad kompatibel bybo larmar om mysteriet vid dess slut, och därefter är varje varv auktion, detektivstuga, ny plats, minispel och resultat ([spelordningen](docs/specs/SPELORDNING_SPEC.md#sekvens), beslut 2026-12-26). Berättaren, en alv utanför tomtebyn, binder samman momenten med mystisk, lite hånfull och kärleksfull ton (beslut 2026-12-19). Motiven och gissningar öppnas efter sjätte minispelet. Efter tionde minispelet fryses opinionsunderlaget och slutgissningarna lämnas samtidigt om ingen redan vunnit. Alla erforderliga deltagare måste slutföra momentet innan första tryck på nästa går vidare. Vanliga val saknar tidsgräns.

## Var står vad
Läs bara den gren du behöver.

| Område | Fil |
|---|---|
| Antal spelare och hur spelet skalar | [Spelarantal](docs/specs/SPELARANTAL_SPEC.md) |
| Minispel: gemensamma regler och en fil per spel | [Minispel](docs/specs/minispel/README.md) |
| Spelordning: introduktion, fast minispel per plats, fasta moment och final | [Spelordning](docs/specs/SPELORDNING_SPEC.md) |
| Nissar, namn, roller, relationer | [Nissar](docs/specs/NISSAR_SPEC.md) |
| Hemligheter, signaler och mobilvy | [Mobilen](docs/specs/MOBIL_SPEC.md) |
| Fördelar som köps på Nisseauktionen (Peka ut, Friköp, Tjuvknep, Tjuvkika, Avslöja uppdrag) | [Fördelar](docs/specs/FORDELAR_SPEC.md) · [Peka ut](docs/specs/PEKA_UT_SPEC.md) |
| Gissning, utslag och final | [Gissning och final](docs/specs/GISSNING_FINAL_SPEC.md) |
| Mysteriet, ledtrådar, lösbarhet | [Mysteriet](docs/specs/MYSTERY_SPEC.md) · [Creator](docs/specs/MYSTERY_CREATOR_SPEC.md) · [Validator](docs/specs/MYSTERY_VALIDATOR_SPEC.md) |
| Detektivbok, samtal, pengar, design, acceptanskriterier, öppna frågor | [Speldetaljer](docs/specs/SPELDETALJER_SPEC.md) |
| Sessioner, paus och utträde | [Session](docs/specs/SESSION_SPEC.md) |
| Utseende | [Designsystem](docs/design/DESIGN_SYSTEM.md) |
| Teknik | [Teknik](TECH_SPEC.md) |

## Nästa steg
Implementationen pågår i små vertikala GitHub-ärenden. Se [kända skillnader](docs/DECISIONS.md) mellan beslut och kod.
