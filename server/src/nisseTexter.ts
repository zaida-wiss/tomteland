// Nissarnas godkända namn och personligheter (#898): den enda källan i koden för rummet på platsen (#795) och spelboken
// (#589, #893). Ordalydelsen står i docs/design/NISSE_PERSONLIGHET.md och ett test håller dem lika.
// Texterna är låsta tills nissen är intervjuad: skicka bara det spelaren har rätt att läsa.
export const NISSAR: Readonly<Record<string, { namn: string, text: string }>> = {
  N01: { namn: 'Kanel', text: 'Kanel är den första som kommer till verkstan varje morgon. Hen tycker om att baka och bjuder alltid på något gott.' },
  N02: { namn: 'Gran', text: 'Gran är lugn och tål att vänta. Hen lyssnar hellre än pratar, men när hen säger något brukar det stämma.' },
  N03: { namn: 'Knäck', text: 'Knäck skrattar högt och hittar på skämt hela tiden. Hen är bra på att få andra att slappna av.' },
  N04: { namn: 'Snö', text: 'Snö är försiktig och vill alltid veta hur saker fungerar. Hen gillar att ha koll på allt som händer.' },
  N05: { namn: 'Lingon', text: 'Lingon har alltid en åsikt och säger den rakt ut. Hen gillar att debattera, men är snabb med att be om ursäkt.' },
  N06: { namn: 'Peppar', text: 'Peppar är snabb i tanken och har ofta bråttom. Hen tycker om att lösa problem på egen hand.' },
  N07: { namn: 'Stjärna', text: 'Stjärna drömmer om att resa till stora städer. Hen berättar gärna om sina planer och är alltid lite uppspelt.' },
  N08: { namn: 'Frost', text: 'Frost är tyst och ganska allvarlig. Hen tycker om ordning och reda och vill att allt ska stämma.' },
  N09: { namn: 'Mistel', text: 'Mistel är vänlig mot alla, även mot främlingar. Hen har svårt att säga nej när någon ber om hjälp.' },
  N10: { namn: 'Kotte', text: 'Kotte är praktisk och gillar att bygga och laga saker. Hen är lite blyg men pratar gärna om det hen kan bäst.' },
  N11: { namn: 'Glögg', text: 'Glögg är glad och festlig och älskar att vara med andra. Hen har ett mjukt hjärta för dem som är ensamma.' },
  N12: { namn: 'Björk', text: 'Björk är tålmodig och säger sällan något i förväg. Hen tycker om långa promenader i skogen när det är lugnt.' },
  N13: { namn: 'Tistel', text: 'Tistel är lite stickig utåt men har ett varmt hjärta. Hen värdesätter ärlighet mer än något annat.' },
  N14: { namn: 'Mandel', text: 'Mandel är nyfiken och ställer många frågor. Hen vill alltid förstå varför saker händer.' },
  N15: { namn: 'Natt', text: 'Natt är eftertänksam och tycker om stillhet. Hen gillar små stjärnor på himlen.' },
  N16: { namn: 'Kardemumma', text: 'Kardemumma vill alltid göra saker rätt. Hen är lite perfektionist men mycket hjälpsam.' },
  N17: { namn: 'Polka', text: 'Polka dansar när hen är glad och sjunger när hen är nervös. Hen startar gärna stämningen.' },
  N18: { namn: 'Enris', text: 'Enris är envis och ger sig inte så lätt. Hen är lojal mot sina vänner och håller sina löften och vill att man ska kunna lita på varandra.' },
  N19: { namn: 'Ljus', text: 'Ljus är ordningsam och hjälper till att få andra att samarbeta. Hen är lugn även när det blir stökigt.' },
  N20: { namn: 'Skymning', text: 'Skymning är drömmande och gillar att fundera på stora frågor.' },
  N21: { namn: 'Krydda', text: 'Krydda är frispråkig och lite spydig ibland. Hen är snabb med skämt men tar sällan illa upp själv.' },
  N22: { namn: 'Mossa', text: 'Mossa är jordnära och trivs i naturen. Hen är tålmodig och tar gärna hand om djuren i byn.' },
  N23: { namn: 'Kola', text: 'Kola är självsäker och visar gärna vad hen kan. Hen är stolt över sina prestationer, men lika glad för andras.' },
  N24: { namn: 'Måne', text: 'Måne är omtänksam och tar gärna hand om de små i byn. Hen glömmer aldrig en födelsedag.' },
  N25: { namn: 'Pärla', text: 'Pärla är noggrann och gillar när allt är vackert. Hen har alltid ett fint ord till de andra.' },
  N26: { namn: 'Järnek', text: 'Järnek är stark och lite grov i rösten. Hen hjälper gärna till när något tungt ska bäras.' },
  N27: { namn: 'Saffran', text: 'Saffran är impulsiv och gör det hen känner för. Hen är spontan, glad och lätt att gilla.' },
  N28: { namn: 'Glitter', text: 'Glitter är pratsam och trivs i centrum. Hen har alltid något spännande att berätta.' },
  N29: { namn: 'Halm', text: 'Halm är rolig och lite tokig, och hittar på galna idéer. Hen tycker om att överraska andra.' },
  N30: { namn: 'Julros', text: 'Julros är ansvarsfull och vill att alla ska må bra. Hen är ofta den första som ser när någon behöver hjälp.' }
}

// Alla nissar i byn, i ordningen N01–N30. Vilken som helst av dem kan vara skyldig (#1217).
export const NISSE_IDS: readonly string[] = Object.keys(NISSAR)
