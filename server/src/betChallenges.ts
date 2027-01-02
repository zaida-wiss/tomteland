// Säker på det? Muntligt (#534): paren ur docs/specs/minispel/SKA_VI_SLA_VAD_UTMANINGAR.md (godkända 2026-12-23). Ändra båda.
import type { Pair } from './bet.js'

const c = (text: string, seconds: number | null = 30) => ({ text, seconds, hold: false })
/** Man gör det hela tiden: klarad när tiden är slut. */
const h = (text: string, seconds = 30) => ({ text, seconds, hold: true })

export const ORAL_PAIRS: Pair[] = [
  { adult: c('Säg 6 sminkprodukter'), child: c('Säg 5 saker man har i badrummet') },
  { adult: c('Säg 7 huvudstäder'), child: c('Säg 5 djur') },
  { adult: c('Säg 10 svenska städer'), child: c('Säg 5 färger') },
  { adult: c('Säg 6 kryddor'), child: c('Säg 5 frukter') },
  { adult: c('Säg 7 bilmärken'), child: c('Säg 4 saker som har hjul') },
  { adult: c('Säg 8 saker som finns i en kökslåda'), child: c('Säg 5 saker man kan äta till frukost') },
  { adult: c('Säg 6 julsånger', 60), child: c('Säg 3 julsånger') },
  { adult: c('Säg 4 av tomtens renar på valfritt språk', 60), child: c('Säg 4 saker som finns i en julstrumpa') },
  { adult: c('Säg 8 saker på julbordet'), child: c('Säg 5 sorters godis') },
  { adult: c('Rabbla alfabetet baklänges', 60), child: c('Säg alfabetet', 60) },
  { adult: c('Räkna baklänges från 100 med 7 i taget, tre steg', 60), child: c('Räkna baklänges från 10') },
  { adult: c('Säg 8 ord som börjar på K'), child: c('Säg 4 ord som börjar på S') },
  { adult: c('Säg 6 blommor'), child: c('Säg 4 saker som växer') },
  { adult: c('Säg 10 länder i Europa'), child: c('Säg 3 länder') },
  { adult: c('Säg 7 instrument'), child: c('Säg 4 saker som låter') },
  { adult: c('Säg 4 ord som rimmar på hatt'), child: c('Säg 2 ord som rimmar på katt') },
  { adult: c('Säg 5 yrken som slutar på -are'), child: c('Säg 4 yrken') },
  { adult: c('Säg 5 sorters fisk'), child: c('Säg 4 djur som kan simma') },
  { adult: c('Säg 8 sporter'), child: c('Säg 4 lekar') },
  { adult: c('Säg årets månader baklänges'), child: c('Säg veckans dagar') },
  { adult: c('Säg 5 planeter'), child: c('Säg 4 saker man ser på himlen') },
  { adult: c('Säg 3 svenska kungar eller drottningar', 60), child: c('Säg 4 sagofigurer') },
  { adult: c('Säg 6 verktyg'), child: c('Säg 4 saker i ett klassrum eller på förskolan') },
  { adult: c('Säg 5 brädspel eller kortspel'), child: c('Säg 4 leksaker') },
  { adult: c('Säg 10 kläder'), child: c('Säg 5 kläder man har på vintern') },
  { adult: c('Säg ”sex laxar i en laxask” fem gånger utan fel'), child: c('Säg ”tomten tappar tofflan” tre gånger utan fel') },
  { adult: c('Säg 5 dansstilar'), child: c('Säg 4 saker man kan göra i snö') },
  { adult: c('Säg 3 andra ord för att gå'), child: c('Härma 4 olika djurläten') },
  { adult: c('Säg 6 maträtter från andra länder'), child: c('Säg 4 maträtter') },
  { adult: c('Säg 2 huvudstäder som börjar på samma bokstav', 60), child: c('Säg namnen på 5 personer i rummet') },
  { adult: h('Prata ensam i 1 minut utan att pausa, naturligt som i ett samtal', 60), child: h('Prata i 30 sekunder om ditt favoritdjur') },
  { adult: h('Prata om julgranar utan att säga ”och”'), child: h('Berätta om din dag utan att säga ”och”') },
  { adult: c('Sälj en trasig strumpa till gruppen utan att skratta'), child: c('Berätta varför alla borde äta glass till frukost') },
  { adult: c('Hitta på en julsaga där varje mening börjar på nästa bokstav, från A till H', 60), child: c('Hitta på en saga om en gris, en tomte och en raket', 60) },
  { adult: h('Svara på gruppens frågor utan att säga ja eller nej', 60), child: h('Svara på gruppens frågor utan att säga nej') },
  { adult: h('Håll ett tacktal till en stekpanna utan att pausa'), child: c('Säg tre snälla saker till en stol') },
  { adult: h('Prata som en sportkommentator om det som händer i rummet, utan att pausa'), child: h('Prata som en robot') },
  { adult: h('Håll en ton utan att andas in'), child: c('Säg ”hohoho” 10 gånger utan att skratta') },
  { adult: c('Sjung en julsång med bara ordet ”mjau” så att någon känner igen den', null), child: c('Sjung en julsång som en katt', null) },
  { adult: c('Viska en mening så att någon tvärs över rummet kan upprepa den'), child: c('Säg en mening med stängd mun så att någon förstår den') },
  { adult: h('Prata oavbrutet om potatis'), child: h('Prata om din favoritmat') },
  { adult: c('Förklara en brödrost utan att säga bröd, rosta eller varm'), child: c('Förklara en banan utan att säga gul eller frukt') },
  { adult: c('Hitta på 5 ursäkter för varför tomten är sen'), child: c('Hitta på 2 ursäkter för varför tomten är sen') },
  { adult: c('Berätta en hemsk nyhet med jätteglad röst'), child: c('Säg ”jag är jättearg” med jätteglad röst') },
  { adult: h('Prata utan att säga ett ord som börjar på S'), child: h('Prata utan att säga ”jag”') },
  { adult: h('Berätta om din dag på i-språket: byt alla vokaler mot i'), child: c('Säg ”tomten äter gröt” på i-språket: ”timtin itir grit”') },
  { adult: c('Sjung första versen av en julsång på i-språket', null), child: c('Säg namnen på 3 personer i rummet på i-språket') }
]

export const betClip = (pair: number, version: 'adult' | 'child') => `saker-${pair + 1}-${version === 'adult' ? 'vuxen' : 'barn'}`

/** Manuset för nissrösten (#929): utmaningarna i båda versionerna och frågan om man vill satsa. */
export const betManuscript = (): Record<string, string> => ({
  ...Object.fromEntries(ORAL_PAIRS.flatMap((pair, i) => (['adult', 'child'] as const).map(v => [betClip(i, v), pair[v].text]))),
  // TV:n säger det som gäller alla (#1407). Namn och tomtepengar läses aldrig upp.
  'saker-tv-satsa': 'Satsa på Ja eller Nej i mobilen. Uppdraget står där.',
  'saker-tv-rosta': 'Klarades uppdraget? Rösta i mobilen.',
  'saker-tv-klarad': 'Klarad!',
  'saker-tv-inte-klarad': 'Inte klarad.',
  'saker-satsa': 'Klarar hen det? Välj ja eller nej och hur mycket, och tryck på satsa. Eller avstå.'
})
