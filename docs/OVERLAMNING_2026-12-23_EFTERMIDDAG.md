# Överlämning 2026-12-23, eftermiddag

Läs först: [AGENTS.md](../AGENTS.md), [beslut](DECISIONS.md) (senaste överst), [ärendehantering](agents/issue-tracker.md).

Kontrollerad mot GitHub och origin/stage (29957d3) 2026-12-23 kl. 18.10. Andra sessioner har mergat till stage under eftermiddagen. Det som står här är verifierat, om inget annat sägs.

## Läge

- **#463** är mergad till stage kl. 13:40. Grenen `feature/451-dev-knappar-platser` är raderad.
- **#487** (del av #467) är mergad till stage kl. 16:54.
- **#467** är stängd. En annan session stängde den genom **PR #581** (beslutsposten "alla ord och utmaningar i minispelen, och de tio platserna") kl. 18:08. Jag har inte verifierat att #581 täcker allt som #467 krävde.
- **#462** (grilla motsägande beslut om Peka ut, Avslöja uppdrag och Misstänkt) är stängd sedan 14:27. Besluten står i [DECISIONS.md](DECISIONS.md) under 2026-12-23.
- **#465** (rätta ärenden som motsäger beslut) har `status: blockers`. Dess tidigare blockerare, #462, är borta. Ärendet står kvar tills någon har kontrollerat vilka motsägelser som finns kvar mot de nya besluten. Kommentar lagd 18.10.
- **#470** är verifierad. Inga filer ändrades. Avvikelser står i ärendekommentarer: #200 (fyra bakgrunder och fyra svarsbilder, inte tre och fem) och #222 (gamla sexlistan i kod, "Var avundsjuk" finns inte i den godkända listan). Ärendet är öppet men släppt.
- **#359** är delvis granskad. Ungefär 90 öppna backlog- och in progress-ärenden finns, och ett urval är bedömt. Kommentarer på #362, #341, #314, #384 och #13. Ärendet är öppet men släppt.
- **#362** har `status: blockers`. **#341** har `status: in progress`, utan ägare och utan kod.

## tvspelarlista (ej löst)

- Den gröna PR-körningen för #463 körde ingen e2e, eftersom Verify hoppar över e2e när basgrenen är `stage`. Push-körningen för `33e1553` fallerade på båda testen i `e2e/tvspelarlista.spec.ts` (kort 1 överlappar "Var i spelet" med 2 px).
- Lokalt passerar testen. Geometrin skiljer sig: kortbredd 92 px lokalt mot 98 px i CI, och kort 1 startar på x=216 lokalt mot x=192 i CI. **Orsaken är inte fastställd.** Troligen skiljer textmåtten mellan Linux och Mac, men det är inte bevisat.
- Push-körningen för `fbcd218` var grön när #463 mergades, men det är bara en körning.
- **Stage kör ingen e2e.** Verify hoppar över e2e för både pull_request och push till `stage`. Testet finns kvar på stage och skyddar därför inte stage.

## Öppna beslut (ställ en i taget, med rekommenderat svar)

1. **Detektivbokens ikon.** [DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md) rad 89 säger uppe till vänster (beslut 2026-12-22 #330). Rad 112 säger uppe till höger. Konflikten finns kvar. Rekommendation: uppe till vänster, och undantaget läggs in på rad 112.
2. **Föråldrad bild.** [referens/README](design/referens/README.md) rad 17 beskriver `startsida-tv.png` med "2–4 spelare". Konflikten finns kvar. Rekommendation: byt bilden, eller ändra beskrivningen till att bilden visar föråldrad text.
3. **Platsnamn.** [GISSNING_FINAL_SPEC](specs/GISSNING_FINAL_SPEC.md) och [BAKGRUNDER](design/BAKGRUNDER.md) anger de nio namnen som fakta, men [minispel/README](specs/minispel/README.md) säger att de inte är bekräftade. Inte verifierat om #581 ändrade det. Rekommendation: märk namnen som platshållare.
4. **#222.** Ta de tio godkända motiven nu? Rekommendation: ja, eftersom beslutet 2026-12-22 är godkänt.
5. **#362 och #341.** Flytta #341 till backlog, eftersom ingen kod finns? Rekommendation: ja.
6. **#359.** Granska resten i omgångar om cirka 15 ärenden, och stäng sedan. Rekommendation: ja.
7. **Render och Atlas (#3, #4, #5, #238, #239).** Vem kontrollerar? Rekommendation: ägaren, med en kort checklista i en kommentar.
8. **Stage utan e2e.** Ska e2e köras på stage, eller räcker det att köra den till dev? Rekommendation: lägg tvspelarlista-testet i en körning som faktiskt körs, och lös 2 px-felet först. Verify är skriven så här med avsikt, enligt AGENTS.md ("Till stage ska det gå fort"), så det är ditt beslut.

## Nästa steg

1. Svara på beslut 1–3 och uppdatera specerna och #465.
2. Lös tvspelarlista-felet. Kör e2e lokalt med samma geometri som CI, eller ändra layouten så att kanten mot hörnen inte beror på textmått. Testet får inte försvagas.
3. Fortsätt #359 i omgångar.

## Sett och saknas

Varje punkt ovan finns som ärende eller ärendekommentar. Inget ligger bara i chatten.
