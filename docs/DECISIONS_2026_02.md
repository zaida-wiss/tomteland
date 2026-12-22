# Historik 2026 – 17 december

[Beslut och senare ändringar](DECISIONS.md)

## 2026-12-17 – Gemensam komponentstil
- Primärknappar: julröda med guldkant. Sekundärknappar: grangröna med guldkant.
- Spelpaneler: mörkt trä med rundade hörn. Ledtrådskort: åldrat pergament.
- Tomtepengar: guldmynt med präglad tomteluva. Ikoner: sagolika 3D-illustrationer.
- Rubriker: sagolik serifstil. Brödtext: tydlig sans-serif.
- Samma komponenter på TV och mobil, med responsiv storlek och placering.
- NPF-vänlig utformning prioriterar tydlighet, stora tryckytor och begränsade animationer.
- Exakta typsnitt, mått, kontraster och grafiska resurser återstår att fastställa.

## 2026-12-17 – Animationer och visuella effekter
- Mjukt fallande snö, glitter vid upptäckta ledtrådar, animerade tomtemynt vid vinster, nissar som vinkar, hoppar och firar samt mjuka övergångar mellan spelmoment.
- Effekterna ska förstärka julmagin utan att distrahera från spelet.
- Möjlighet att minska animationer för en lugnare spelupplevelse. Exakta animationer och teknisk implementation beslutas senare.

## 2026-12-17 – Ljuddesign
- Stämningsfull instrumental julmusik, unika ljud för vinster, ledtrådar och tomtepengar samt diskreta miljöljud som sprakande eld och bjällror.
- Musik anpassas efter aktuellt spelmoment.
- Separata volymkontroller för musik, ljudeffekter och berättarröst.
- TV ansvarar för gemensamma ljud så att mobiler inte spelar samma ljud samtidigt.
- Exakta ljud, musikstycken, licenser och teknisk implementation fastställs senare.

## 2026-12-17 – Berättarröst och tal
- Förinspelad varm, sagolik huvudberättare och individuella röster för viktiga bynissar.
- Upplästa spelinstruktioner och berättelsemoment, textning av allt tal och möjlighet att repetera instruktioner.
- Repetition av instruktioner ska inte ge tillgång till tidigare tillfälliga ledtrådar i vuxenläget i strid med befintliga spelregler.
- Röster produceras i förväg utan AI-generering under spelet. Exakta röster, ljudfiler och licenser väljs senare.

## 2026-12-17 – Spelvärld och gemensam karta
- Återkommande miljöer: Tomtebyns torg (samlingsplats), Tomtens verkstad, nissarnas bostäder, julmarknaden, pepparkaksbageriet, renstallet, den magiska vinterskogen, Tomtens kontor och julklappslagret.
- Miljöerna får permanenta visuella identiteter och återanvänds i berättelser, minispel och mysterier.
- En gemensam karta över Tomteland ska fastställa byggnadernas inbördes placering och fungera som referens för framtida grafik.
- Exakt kartlayout och vilka miljöer som behöver färdigställas för MVP beslutas senare.

## 2026-12-17 – Kartan som aktiv spelyta
- TV visar aktuell berättelseplats och spelarnissarnas förflyttningar mellan byggnader. Aktuella byggnader markeras med varmt magiskt sken.
- Mobilen erbjuder en översiktskarta. Upptäckta platser markeras successivt.
- Kartan kan innehålla visuella ledtrådar enligt befintliga regler för barn- och vuxenläge samt rättvis ledtrådsfördelning.
- Exakt interaktion, kartlayout och implementation beslutas senare.

## 2026-12-17 – Gemensam spelpanel och personlig detektivbok
- TV:n visar den gemensamma spelpanelen med spelets progression, aktuell plats och gemensamma spelmoment. Gruppen förflyttas gemensamt mellan platserna.
- Varje spelare har en personlig, bläddringsbar detektivbok i mobilen med lättillgängliga sidor för geografisk karta, relationskarta, karaktärer, bevismaterial, ledtrådar och egna anteckningar.
- Geografisk karta och relationskarta är separata vyer. Gemensam information kan även presenteras på TV när berättelsen kräver det, men detaljer ska kunna granskas i mobilen. Privata uppgifter visas endast för behörig spelare.
- Detta förtydligar tidigare kart- och spelpanelsbeslut. Exakt sidindelning, navigering och layout återstår; inga teknikval låses.

## 2026-12-17 – Motiv och återspelbarhet
- Varje grundberättelse har förskrivna, utbytbara berättelseblock och kompatibla motiv. Spelmotorn väljer en logiskt sammanhängande kombination av skyldig, motiv, föremål och plats vid sessionsstart. Lösningen låses därefter.
- Även vilseledande motiv och sidoberättelser kan variera. Ledtrådar och berättelse måste stämma med den valda lösningen. Ingen AI behövs under spelet.
- Berättelsen klarnar successivt. Motivalternativen blir synliga i detektivbokens flik Mysteriet först efter runda tre, när gissningar öppnas. Tidigare berättelsemoment kan ge antydningar. Tidigare beslut om att en unik lösning inte ska kunna härledas före runda fem kvarstår.
- Kartfliken i MVP visar upptäckta platser och gruppens aktuella position, utan fria anteckningar. Övrig flikindelning och navigering återstår.

## 2026-12-17 – Mysteriet, Opinionskollen och finalbudgivning
- Spelare kan stryka alternativ och aktivt markera misstankar i sin privata detektivbok för nissar, föremål, platser och upplåsta motiv.
- Opinionskollen är en köpbar fördel som sammanställer aktiva misstankemarkeringar per kategori, inte strykningar. Den visar ledande alternativ utan namn eller besked om rätt svar; ingen tydlig majoritet kan också vara resultatet.
- Efter runda fem, innan budgivningen annonseras, fryses underlaget. Senare ändringar påverkar inte sammanställningen.
- Sluten budgivning med tomtepengar inför finalen: alla spelare får delta, högsta bud vinner fördelen. Flera olika fördelar kan erbjudas så att spelare kan prioritera olika även vid två deltagare. Ingen särskild uteslutning för två spelare; full anonymitet kan då inte garanteras.
- Exakta priser, övriga fördelar, lika bud och regler för samtidiga bud återstår.

## 2026-12-17 – Chansningar
- Opinionskollen är en fördel. Extra samtal med bybo tillhör i stället den separata kategorin Chansning: spelaren vet inte i förväg om samtalet hjälper eller vilseleder.

## 2026-12-17 – Rörelsestyrda minispel och sabotage
- MVP ska innehålla rörelsestyrt minispel, exempelvis Nisseracet på skridskor, med mobilen som kontroll och gemensam spelvy på TV.
- Tomtegröt (ersätter slajm) och snöstorm är godkända sabotage i minispel. Sabotage får endast påverka minispel, aldrig insamlade bevis eller mysteriets lösning.
- Rörelsesensorernas stöd på iPhone och Android behöver testas.

- Spelaren som använder ett sabotage väljer själv vilken motspelare som drabbas; målet slumpas inte.

- Den drabbade spelaren får veta vem som använde sabotaget.

## 2026-12-17 – Slumpad huvudhändelse
- Mysteriets huvudhändelse slumpas vid sessionsstart bland mordmysterium, försvinnande, stöld och kidnappning. Berättelse och ledtrådar ska vara förenliga med den valda händelsen och den låsta lösningen.
- Sabotage är en separat spelmekanik som endast hör till minispelen, inte en typ av huvudhändelse i berättelsen.
- Exakt berättelseinnehåll och urval per jargong återstår att besluta.

## 2026-12-17 – Gemensam berättelseintroduktion
- Alla mysterietyper börjar med samma vardagliga, juliga upptakt i Tomteland, innan huvudhändelsen avslöjas.
- Spelarnissarna presenteras med sina ansikten och roller under introduktionen, utan att avslöja hemliga personlighetsprofiler eller lösningen.
- Om introduktionen utspelar sig på morgonen eller kvällen återstår att besluta.

## 2026-12-17 – Första rundan och mysteriets avslöjande
- Första huvudrundan presenterar byn, byborna och relationerna samt innehåller minst ett minispel.
- Diskreta ledtrådar kan förekomma innan spelarna känner till huvudhändelsen och få betydelse i efterhand.
- Mysteriets huvudhändelse avslöjas i slutet av första huvudrundan.

- En bybo upptäcker huvudhändelsen och larmar hela Tomteland i slutet av första rundan. Bybon väljs slumpmässigt bland berättelsens kompatibla bybor för att skapa variation mellan spelsessioner.

## 2026-12-17 – Neutral berättarröst mellan rundorna
- En neutral, julstämningsfull berättarröst binder ihop rundorna och berättelsens övergångar, utöver bybornas individuella röster.
