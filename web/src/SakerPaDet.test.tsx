import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { SakerPaDetMobil, SakerPaDetTv } from './SakerPaDet'

type Bet = NonNullable<GameView['bet']>
const names = ['Kanel', 'Snöa']
const challenge = { text: 'Säg 5 djur', seconds: 30, hold: false }
const mine = (bet: Partial<Bet>) => renderToStaticMarkup(
  <SakerPaDetMobil bet={{ stage: 'ready', actor: 1, challenge, mine: true, ...bet }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} />)
const tv = (bet: Partial<Bet>) => renderToStaticMarkup(<SakerPaDetTv bet={{ stage: 'ready', actor: 1, challenge, ...bet }} names={names} />)

it('TV:n visar vem, utmaningen och tiden, och en klocka när den går', () => {
  expect(tv({})).toMatch(/Kanel.*Säg 5 djur.*30 sekunder/s)
  expect(tv({})).not.toContain('role="timer"')
  expect(tv({ stage: 'running', remaining: 20000 })).toMatch(/role="timer"[^>]*>20</)
})

it('en sång har ingen klocka och ingen tid', () => {
  const song = { text: 'Sjung en julsång', seconds: null, hold: false }
  expect(tv({ challenge: song, stage: 'running' })).not.toMatch(/timer|sekund|minut/)
  expect(tv({ challenge: song })).not.toMatch(/sekund|minut/)
})

it('mobilen har en enda knapp: Start för barnet, sedan Stopp eller Jag missade', () => {
  for (const [bet, name] of [[{ start: true }, 'Start'], [{ stage: 'running' }, 'Stopp'], [{ stage: 'running', challenge: { ...challenge, hold: true } }, 'Jag missade']] as const) {
    const html = mine(bet)
    // Ljudsymbolen (#929) räknas inte: den är diskret och finns inte medan klockan går.
    expect(html.match(/<button(?![^>]*aria-label="Läs upp")/g)).toHaveLength(1)
    expect(html).toContain('</svg>' + name + '</button>')
    expect(html).toContain('Säg 5 djur')
  }
})

it('den som inte är på tur tittar på TV:n, utan utmaning och knapp', () => {
  const html = mine({ mine: false, challenge: undefined })
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toMatch(/<button|Säg 5 djur/)
})

it('resultatet säger med tecken och text om utmaningen klarades', () => {
  expect(tv({ stage: 'result', cleared: true, reward: 50 })).toMatch(/✓.*Klarad.*50 tomtepengar/s)
  expect(tv({ stage: 'result', cleared: false, reward: 0 })).toMatch(/✗.*Inte klarad/s)
  expect(mine({ stage: 'result', cleared: true, reward: 50 })).not.toContain('<button')
})

it('säger klart när alla har gjort sin utmaning', () => {
  expect(tv({ stage: 'done', actor: undefined, challenge: undefined })).toContain('Klart!')
})

// Satsningen på Ja eller Nej (#535) och lagen (#537).
const wagering = (bet: Partial<Bet>) => renderToStaticMarkup(
  <SakerPaDetMobil bet={{ stage: 'betting', actor: 1, challenge, mine: false, ...bet }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} wager={() => {}} />)

it('den som tittar kan satsa Ja eller Nej med 5, 10 eller 20, eller avstå', () => {
  const html = wagering({ me: { balance: 50, may: true } })
  for (const label of ['Ja', 'Nej', '5', '10', '20', 'Satsa', 'Avstå']) expect(html).toContain('>' + label + '</button>')
  expect(html).toContain('Du har 50 tomtepengar')
})

it('den som inte får satsa, till exempel i laget som gör utmaningen, ser ingen knapp för det', () => {
  const html = wagering({ me: { balance: 50, may: false } })
  expect(html).not.toMatch(/<button/)
  expect(html).toContain('Titta på TV:n')
})

// #1013: utmaningen syns för dem som ska satsa, men inte för den på tur eller TV:n förrän alla har satsat.
it('den som satsar ser utmaningen och kan få den uppläst', () => {
  const html = wagering({ challenge: { ...challenge, clip: 'saker-1-vuxen' }, me: { balance: 50, may: true } })
  expect(html).toContain('Säg 5 djur')
  expect(html.match(/aria-label="Läs upp"/g)).toHaveLength(2)
})

it('den på tur ser ingen utmaning under satsningen, bara att den väntar', () => {
  const html = mine({ stage: 'betting', challenge: undefined, me: { balance: 0, may: false } })
  expect(html).toContain('Väntar på satsningarna')
  expect(html).not.toMatch(/<button|Säg 5 djur/)
})

it('TV:n visar under satsningen vem det gäller och vilka som saknas, utan utmaning och klocka', () => {
  const html = tv({ stage: 'betting', challenge: undefined, acted: [], missing: [2] })
  expect(html).toMatch(/Kanel.*Satsa.*mobilen.*Väntar på Snöa/s)
  expect(html).not.toMatch(/Klart!|role="timer"/)
  expect(tv({ stage: 'betting', challenge: undefined, missing: [1, 2, 3, 4, 5, 6, 7] })).toContain('Väntar på 7 nissar')
})

it('den som har satsat ser sin insats och väntar, och den på tur väntar på satsningarna', () => {
  expect(wagering({ me: { balance: 40, may: false, stake: { pick: 'yes', amount: 10 } } })).toMatch(/Ditt svar är inskickat.*Du har satsat.*Titta på TV:n/s)
  expect(wagering({ me: { balance: 50, may: false, passed: true } })).toContain('Du avstod')
  expect(wagering({ mine: true, challenge, me: { balance: 0, may: false } })).toContain('Väntar på satsningarna')
})

it('mobilen säger vilket lag man är med i', () => {
  expect(wagering({ team: 3, me: { balance: 0, may: false } })).toContain('Du är i lag 3.')
  expect(mine({ team: 2 })).toContain('Du är i lag 2.')
})

it('efter utfallet säger mobilen med text vad man satsade och vad det gav', () => {
  const won = renderToStaticMarkup(<SakerPaDetMobil bet={{ stage: 'result', actor: 1, cleared: true, reward: 50, me: { balance: 60, may: false, stake: { pick: 'yes', amount: 10 }, won: true } }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} />)
  expect(won).toMatch(/Du satsade 10 på Ja: rätt, \+10 tomtepengar/)
  const lost = renderToStaticMarkup(<SakerPaDetMobil bet={{ stage: 'result', actor: 1, cleared: false, reward: 0, me: { balance: 40, may: false, stake: { pick: 'no', amount: 10 }, won: false } }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} />)
  expect(lost).toMatch(/Du satsade 10 på Nej: fel, −10 tomtepengar/)
})

it('TV:n visar satsningarna först när utmaningen är avgjord, och lagen', () => {
  expect(tv({ stage: 'betting', acted: [2] })).toMatch(/1 har satsat eller avstått/)
  const decided = tv({ stage: 'result', cleared: true, reward: 50, wagers: [{ seat: 2, pick: 'yes', amount: 10, won: true }, { seat: 1, pick: 'no', amount: 5, won: false }] })
  expect(decided).toMatch(/Snöa<\/b><small>.*?satsade 10 på Ja: rätt<\/small>.*?<td>\+10<\/td>/)
  expect(decided).toMatch(/Kanel<\/b><small>.*?satsade 5 på Nej: fel<\/small>.*?<td>\+0<\/td>/)
  const teamed = tv({ team: 2, teams: [[1], [2]] })
  expect(teamed).toMatch(/Lag 2: Snöa/)
  expect(teamed).toMatch(/Lag 1: Kanel/)
})

// #1095: efter varje utmaning röstar de andra om den klarades.
it('TV:n frågar efter rösterna och säger hur många som saknas, aldrig utfallet före dem', () => {
  const voting = tv({ stage: 'vote', votesLeft: 2 })
  expect(voting).toMatch(/Klarade Kanel uppdraget\?.*mobilen/s)
  expect(voting).toContain('2 röster saknas')
  expect(tv({ stage: 'vote', votesLeft: 1 })).toContain('1 röst saknas')
  expect(voting).not.toMatch(/Klarad!|Inte klarad|role="timer"/)
})

it('den som tittade får två val med tumme och text, men inte den som gjorde utmaningen', () => {
  const voting = mine({ stage: 'vote', mine: false, me: { balance: 0, may: false, vote: true } })
  expect(voting).toContain('Klarade Kanel uppdraget?')
  expect(voting).toMatch(/data-symbol="tumme-upp"[^>]*>(?:(?!<\/button>)[\s\S])*<\/svg>Klarad<\/button>/)
  expect(voting).toMatch(/data-symbol="tumme-ner"[^>]*>(?:(?!<\/button>)[\s\S])*<\/svg>Inte klarad<\/button>/)
  const actor = mine({ stage: 'vote', mine: true, me: { balance: 0, may: false } })
  expect(actor).not.toContain('<button class="saker-val"')
  expect(actor).toContain('De andra röstar om du klarade det')
  const team = mine({ stage: 'vote', mine: false, team: 1, me: { balance: 0, may: false } })
  expect(team).not.toContain('<button class="saker-val"')
  expect(team).toContain('De andra röstar')
})

it('den som har röstat får veta att rösten är inskickad', () => {
  const voted = mine({ stage: 'vote', mine: false, me: { balance: 0, may: false, voted: true } })
  expect(voted).toContain('Din röst är inskickad')
  expect(voted).not.toContain('<button class="saker-val"')
})

// #929 och #1013: den på tur kan få utmaningen uppläst både före och under klockan. TV:n är tyst medan klockan går.
it('har en ljudknapp vid utmaningen, även för den på tur medan klockan går', () => {
  const spoken = { ...challenge, clip: 'saker-1-vuxen' }
  for (const html of [tv({ challenge: spoken }), mine({ challenge: spoken }), mine({ challenge: spoken, stage: 'running' })]) expect(html).toContain('aria-label="Läs upp"')
  expect(tv({ challenge: spoken, stage: 'running' })).not.toContain('aria-label="Läs upp"')
})

it('har en ljudknapp vid frågan om man vill satsa', () => {
  expect(wagering({ me: { balance: 50, may: true } })).toContain('aria-label="Läs upp"')
})

// #799: TV:n visar vems tur det är med namn och stor bild.
it('TV:n visar en stor bild av den på tur, och av var och en i laget', () => {
  const profiles = [{ seat: 1, id: 'N01' }, { seat: 2, id: 'N02' }]
  const shown = (bet: Partial<Bet>) => renderToStaticMarkup(<SakerPaDetTv bet={{ stage: 'betting', actor: 1, ...bet }} names={names} profiles={profiles} />)
  const pictures = (html: string) => html.match(/class="saker-portratt"/g)?.length ?? 0
  expect(pictures(shown({}))).toBe(1)
  expect(shown({})).toContain('aria-label="Kanel"')
  expect(pictures(shown({ team: 1, teams: [[1, 2]] }))).toBe(2)
  expect(pictures(shown({ stage: 'done' }))).toBe(0)
})

// #1093: symboler på satsningsknapparna och runda mynt. Texten står kvar, så att färg aldrig är ensam signal.
const button = (html: string, label: string) => html.match(/<button[\s\S]*?<\/button>/g)?.find(b => b.endsWith('>' + label + '</button>')) ?? ''

it('Ja har tumme upp, Nej tumme ner och Avstå en överstruken peng, alla med sin text', () => {
  const html = wagering({ me: { balance: 50, may: true } })
  expect(button(html, 'Ja')).toContain('data-symbol="tumme-upp"')
  expect(button(html, 'Nej')).toContain('data-symbol="tumme-ner"')
  expect(button(html, 'Avstå')).toContain('data-symbol="avsta"')
  for (const svg of html.match(/<svg[^>]*data-symbol[^>]*>/g)!) expect(svg).toContain('aria-hidden="true"')
})

it('insatserna är runda mynt', () => {
  const html = wagering({ me: { balance: 50, may: true } })
  for (const amount of ['5', '10', '20']) expect(button(html, amount)).toContain('saker-mynt')
})

it('raderna med satsningar har tumme och mynt, på TV:n och i mobilen', () => {
  const rows = tv({ stage: 'result', cleared: true, reward: 50, wagers: [{ seat: 2, pick: 'yes', amount: 10, won: true }, { seat: 1, pick: 'no', amount: 5, won: false }] })
    .match(/<tr data-seat[\s\S]*?<\/tr>/g)!
  expect(rows[0]).toMatch(/Snöa[\s\S]*data-symbol="tumme-upp"[\s\S]*data-symbol="mynt"[\s\S]*satsade 10 på Ja/)
  expect(rows[1]).toMatch(/Kanel[\s\S]*data-symbol="tumme-ner"[\s\S]*data-symbol="mynt"[\s\S]*satsade 5 på Nej/)
  const own = renderToStaticMarkup(<SakerPaDetMobil bet={{ stage: 'result', actor: 1, cleared: true, reward: 50, me: { balance: 60, may: false, stake: { pick: 'yes', amount: 10 }, won: true } }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} />)
  expect(own).toMatch(/data-symbol="tumme-upp"[\s\S]*data-symbol="mynt"[\s\S]*Du satsade 10 på Ja/)
})

// #1326: den som har satsat kan lägga på mer, bara med de mynt man har råd med.
const raising = (bet: Partial<Bet>) => renderToStaticMarkup(
  <SakerPaDetMobil bet={{ stage: 'betting', actor: 1, mine: false, ...bet }} names={names} begin={() => {}} stop={() => {}} missed={() => {}} wager={() => {}} />)
it('mobilen erbjuder att lägga på mer pengar efter satsningen', () => {
  for (const stage of ['betting', 'ready'] as const) {
    const html = raising({ stage, mine: false, challenge: undefined, me: { balance: 30, may: false, stake: { pick: 'yes', amount: 10 }, raise: [5, 10] } })
    expect(html).toContain('Du har satsat 10 tomtepengar')
    expect(html).toContain('aria-label="Lägg på mer"')
    expect(html).toMatch(/>\+5<.*>\+10</s)
    expect(html).not.toContain('>+20<')
  }
})

it('visar ingen höjning när det inte går', () => {
  expect(raising({ stage: 'betting', mine: false, me: { balance: 10, may: false, stake: { pick: 'yes', amount: 10 } } })).not.toContain('Lägg på mer')
})
