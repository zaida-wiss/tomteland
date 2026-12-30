// Nissarnas godkända namn och personligheter (#898): den enda källan i koden för rummet på platsen (#795) och spelboken
// (#589, #893). Ordalydelsen står i docs/design/NISSE_PERSONLIGHET.md och ett test håller dem lika.
// Texterna är låsta tills nissen är intervjuad: skicka bara det spelaren har rätt att läsa.
export const NISSAR: Readonly<Record<string, { namn: string, text: string }>> = {
  N01: { namn: 'Kanel-Nisse', text: 'Kanel-Nisse är den första som kommer till verkstan varje morgon. Hen tycker om att baka och bjuder alltid på något gott.' },
  N02: { namn: 'Gran-Nisse', text: 'Gran-Nisse är lugn och tål att vänta. Hen lyssnar hellre än pratar, men när hen säger något brukar det stämma.' },
  N03: { namn: 'Knäck-Nisse', text: 'Knäck-Nisse skrattar högt och hittar på skämt hela tiden. Hen är bra på att få andra att slappna av.' },
  N04: { namn: 'Snö-Nisse', text: 'Snö-Nisse är försiktig och vill alltid veta hur saker fungerar. Hen gillar att ha koll på allt som händer.' },
  N05: { namn: 'Lingon-Nisse', text: 'Lingon-Nisse har alltid en åsikt och säger den rakt ut. Hen gillar att debattera, men är snabb med att be om ursäkt.' },
  N06: { namn: 'Peppar-Nisse', text: 'Peppar-Nisse är snabb i tanken och har ofta bråttom. Hen tycker om att lösa problem på egen hand.' },
  N07: { namn: 'Stjärna-Nisse', text: 'Stjärna-Nisse drömmer om att resa till stora städer. Hen berättar gärna om sina planer och är alltid lite uppspelt.' },
  N08: { namn: 'Fjäder-Nisse', text: 'Fjäder-Nisse är pigg och visar gärna vägen med sin lykta. Hen tycker om ordning och reda och vill att allt ska stämma.' },
  N09: { namn: 'Mistel-Nisse', text: 'Mistel-Nisse är vänlig mot alla, även mot främlingar. Hen har svårt att säga nej när någon ber om hjälp.' },
  N10: { namn: 'Kotte-Nisse', text: 'Kotte-Nisse är praktisk och gillar att bygga och laga saker. Hen går gärna långa turer med sin stav och berättar om det hen kan bäst.' },
  N11: { namn: 'Glögg-Nisse', text: 'Glögg-Nisse är glad och festlig och älskar att vara med andra. Hen har ett mjukt hjärta för dem som är ensamma.' },
  N12: { namn: 'Björk-Nisse', text: 'Björk-Nisse är tålmodig och säger sällan något i förväg. Hen tycker om långa promenader i skogen när det är lugnt.' },
  N13: { namn: 'Tistel-Nisse', text: 'Tistel-Nisse är lite stickig utåt men har ett varmt hjärta. Hen värdesätter ärlighet mer än något annat.' },
  N14: { namn: 'Mandel-Nisse', text: 'Mandel-Nisse är nyfiken och ställer många frågor. Hen vill alltid förstå varför saker händer.' },
  N15: { namn: 'Natt-Nisse', text: 'Natt-Nisse är eftertänksam och tycker om stillhet. Hen gillar små stjärnor på himlen.' },
  N16: { namn: 'Kardemumma-Nisse', text: 'Kardemumma-Nisse vill alltid göra saker rätt. Hen är lite perfektionist men mycket hjälpsam.' },
  N17: { namn: 'Polka-Nisse', text: 'Polka-Nisse dansar när hen är glad och sjunger när hen är nervös. Hen startar gärna stämningen.' },
  N18: { namn: 'Clementin-Nisse', text: 'Clementin-Nisse är envis och ger sig inte så lätt. Hen är lojal mot sina vänner och håller sina löften och vill att man ska kunna lita på varandra.' },
  N19: { namn: 'Ljus-Nisse', text: 'Ljus-Nisse är ordningsam och hjälper till att få andra att samarbeta. Hen är lugn även när det blir stökigt.' },
  N20: { namn: 'Skymning-Nisse', text: 'Skymning-Nisse är drömmande och gillar att fundera på stora frågor.' },
  N21: { namn: 'Krydda-Nisse', text: 'Krydda-Nisse är frispråkig och lite spydig ibland. Hen är snabb med skämt men tar sällan illa upp själv.' },
  N22: { namn: 'Nypon-Nisse', text: 'Nypon-Nisse är jordnära och trivs i naturen. Hen är tålmodig och tar gärna hand om djuren i byn.' },
  N23: { namn: 'Kola-Nisse', text: 'Kola-Nisse är självsäker och visar gärna vad hen kan. Hen är stolt över sina prestationer, men lika glad för andras.' },
  N24: { namn: 'Måne-Nisse', text: 'Måne-Nisse är omtänksam och tar gärna hand om de små i byn. Hen glömmer aldrig en födelsedag.' },
  N25: { namn: 'Pärla-Nisse', text: 'Pärla-Nisse är noggrann och gillar när allt är vackert. Hen har alltid ett fint ord till de andra.' },
  N26: { namn: 'Järnek-Nisse', text: 'Järnek-Nisse är stark och lite grov i rösten. Hen hjälper gärna till när något tungt ska bäras.' },
  N27: { namn: 'Saffran-Nisse', text: 'Saffran-Nisse är impulsiv och gör det hen känner för. Hen är spontan, glad och lätt att gilla.' },
  N28: { namn: 'Glitter-Nisse', text: 'Glitter-Nisse är pratsam och trivs i centrum. Hen har alltid något spännande att berätta.' },
  N29: { namn: 'Halm-Nisse', text: 'Halm-Nisse är rolig och lite tokig, och hittar på galna idéer. Hen tycker om att överraska andra.' },
  N30: { namn: 'Julros-Nisse', text: 'Julros-Nisse är ansvarsfull och vill att alla ska må bra. Hen är ofta den första som ser när någon behöver hjälp.' }
}

// Alla nissar i byn, i ordningen N01–N30. Vilken som helst av dem kan vara skyldig (#1217).
export const NISSE_IDS: readonly string[] = Object.keys(NISSAR)
