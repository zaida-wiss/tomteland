import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { MinigameView } from '@tomteland/shared'
import { Charades } from './Charades'

const none = () => undefined
const round: MinigameView = { actor: 1, countdown: 0, reading: 0, remaining: 30000, finished: false, turn: 2, turns: 4, points: [100, 50, 0, 50], correct: [] }
const names = ['Alva', 'Bo', 'Cim', 'Dan']
const profiles = [{ seat: 2, id: 'nisse-01', face: undefined, photo: undefined, playerName: 'Robin' }]
const html = (extra: Partial<MinigameView>, tv = true, child = false) => renderToStaticMarkup(
  <Charades round={{ ...round, ...extra }} tv={tv} child={child} names={names} profiles={profiles as never} guess={none} />)
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ')

// #974: inga lag. Alla gissar själva.
it('säger omgången och vem som visar, utan lag', () => {
  const tv = text(html({}))
  expect(tv).toContain('Omgång 2 av 4')
  expect(tv).toContain('Alva visar')
  expect(tv).not.toMatch(/\blag(et)?\b/i)
  expect(text(html({ seat: 2 }, false))).toContain('Du har 50 poäng')
})

it('listar dem som har gissat rätt under tiden, med ansikte och namn i den ordning de tryckte', () => {
  const tv = html({ correct: [4, 2] })
  expect(text(tv).indexOf('Dan')).toBeLessThan(text(tv).indexOf('Bo'))
  expect(tv).toContain('resultat-ansikte')
  expect(text(tv)).toContain('Robin')
})

it('säger till den som gissat rätt att vänta, utan kort', () => {
  const shown = text(html({ seat: 2, solved: true, correct: [2] }, false))
  expect(shown).toContain('Rätt!')
  expect(shown).toContain('Ditt svar är inskickat')
  expect(shown).toContain('Titta på TV:n')
})

it('visar svaret och de rätta med summan efter varje charad på TV:n', () => {
  const shown = text(html({ finished: true, answer: 'En katt', correct: [2, 4], won: [80, 70] }))
  expect(shown).toContain('Det var: En katt')
  expect(shown).toMatch(/Bo \+80 poäng .*Dan \+70 poäng/)
  expect(shown).not.toContain('totalt')
  expect(shown).not.toContain('tomtepengar')
  expect(text(html({ finished: true, answer: 'En katt', correct: [] }))).toContain('Ingen gissade rätt.')
})

// #1201: med fler än tre rätta syns bara ansikten, men poängen ska ändå gå att läsa.
it('visar var och ens poäng även när bara ansiktena får plats', () => {
  const tv = html({ finished: true, answer: 'En katt', correct: [1, 2, 3, 4], won: [80, 70, 60, 50] })
  for (const points of [80, 70, 60, 50]) expect(tv).toContain(`<small>+${points}</small>`)
})

// #981: mobilen har bara det egna.
it('mobilen visar efter charaden bara det egna och hänvisar till TV:n', () => {
  const done = { finished: true, answer: 'En katt', answerCard: { id: 'child-05', symbol: '🐈' }, correct: [2], won: [80] }
  const right = text(html({ ...done, seat: 2 }, false))
  expect(right).toContain('Du gissade rätt: +80 poäng')
  expect(right).toContain('Du har 50 poäng')
  expect(right).toContain('Titta på TV:n')
  const wrong = html({ ...done, seat: 3 }, false)
  expect(text(wrong)).toContain('Du har 0 poäng')
  expect(text(wrong)).not.toContain('Du gissade rätt')
  for (const other of ['En katt', 'child-05', '<li', 'Ingen gissade rätt']) expect(wrong).not.toContain(other)
})

it('säger vad man fick när julcharaderna är slut', () => {
  const done = { finished: true, answer: 'En katt', correct: [2], payouts: [100, 100, 0, 0] }
  expect(text(html(done))).toContain('Julcharaderna är slut')
  expect(text(html(done))).toContain('Den som har visat får lika mycket som den som gissat bäst')
  expect(text(html({ ...done, seat: 1 }, false))).toContain('Du fick 100 tomtepengar')
  expect(text(html({ ...done, seat: 3 }, false))).toContain('Du fick inga tomtepengar')
})

// #906: gissarna väljer bland bildkort i mobilen. Varje kort har symbol och fras, och bilden läggs ovanpå när den finns.
const cards = [{ id: 'child-05', text: 'En katt', symbol: '🐈', clip: 'charad-uppdrag-1' }, { id: 'child-08', text: 'En fågel som flyger', symbol: '🐦', clip: 'charad-uppdrag-2' }]
const playing: Partial<MinigameView> = { cards, seat: 2 }

it('visar korten för gissaren, med tillgängligt namn, symbol och bildfil efter kortets id', () => {
  const shown = html(playing, false)
  expect(shown).toContain('aria-label="En katt"')
  expect(shown).toContain('🐈')
  expect(shown).toContain('src="/charader/child-05.webp"')
  expect(shown).toContain('>En fågel som flyger<')
})

// #928: varje kort går att få uppläst. Högtalaren är en egen knapp utanför kortet, så att den aldrig gissar.
it('barnet har en egen högtalare vid varje kort, utanför kortets knapp', () => {
  const shown = html(playing, false, true)
  const buttons = shown.match(/<button[\s\S]*?<\/button>/g)!
  for (const card of cards) expect(buttons.filter(b => b.includes(`aria-label="Lyssna på: ${card.text}"`))).toHaveLength(1)
  expect(buttons.filter(b => b.includes('class="kort"'))).toHaveLength(2)
  for (const card of buttons.filter(b => b.includes('class="kort"'))) expect(card.slice(7)).not.toContain('<button')
})

// #1194: vuxna läser själva, så de har ingen ljudknapp på korten.
it('den vuxna har korten utan ljudknapp', () => {
  const shown = html(playing, false)
  expect(shown).toContain('aria-label="En katt"')
  expect(shown).not.toContain('Lyssna på')
})

it('visar inga kort under läsningen, och aldrig på TV:n', () => {
  expect(html({ ...playing, reading: 5000 }, false)).not.toContain('En katt')
  expect(html(playing)).not.toContain('En katt')
})

it('döljer alternativen under låset och säger det med symbol, text och nedräkning', () => {
  const shown = text(html({ ...playing, lock: { id: 90000, ms: 10000 } }, false))
  expect(shown).not.toContain('En katt')
  expect(shown).toContain('✖')
  expect(shown).toContain('Fel svar')
  expect(shown).toContain('10 s')
})

it('säger till den som visar att de andra väljer på sina mobiler, utan att peka ut någon själv', () => {
  const shown = html({ prompt: undefined, seat: 1 }, false) + html({ prompt: 'En katt', seat: 1, countdown: 0 }, false)
  expect(shown).not.toContain('Vem gissade rätt')
})

// #978: svaret visas med kortets bild, så att även den som inte läser ser vad det var.
it('visar kortets symbol och bild vid det rätta svaret på TV:n', () => {
  const shown = html({ finished: true, answer: 'En katt', answerCard: { id: 'child-05', symbol: '🐈' }, correct: [] })
  expect(shown).toContain('src="/charader/child-05.webp"')
  expect(shown).toContain('🐈')
})

// Ägaren 2026-12-27: över tio spelare visar lagen samtidigt, och TV:n visar alla.
it('TV:n visar varje lags charad, med form och nummer, och efteråt varje lags svar', () => {
  const acts = [{ team: 1, actor: 1, correct: [2] }, { team: 2, actor: 3, correct: [] }]
  const playing = text(html({ acts }))
  expect(playing).toContain('▲ Lag 1')
  expect(playing).toContain('Alva visar')
  expect(playing).toContain('● Lag 2')
  expect(playing).toContain('Cim visar')
  expect(playing).not.toContain('Alla andra gissar')
  const done = text(html({ finished: true, acts: [{ ...acts[0]!, answer: 'Stöpa ljus' }, { ...acts[1]!, answer: 'Baka knäck' }] }))
  expect(done).toContain('Stöpa ljus')
  expect(done).toContain('Baka knäck')
  expect(done).toContain('Ingen gissade rätt.')
})

it('mobilen säger vilket lag man är med i', () => {
  expect(text(html({ team: 2, seat: 4 }, false))).toContain('Du är med i ● Lag 2')
})

// Ägaren 2026-12-27: nissarna står under bild och text för det de valde. Fler än tre på samma val visas som ansikten.
const six = ['Alva', 'Bo', 'Cim', 'Dan', 'Eli', 'Fia', 'Gun']
const faces = six.map((_, i) => ({ seat: i + 1, id: 'nisse-0' + (i + 1), playerName: undefined }))
const outcome = (extra: Partial<MinigameView>) => renderToStaticMarkup(<Charades tv names={six} profiles={faces as never} guess={none}
  round={{ ...round, finished: true, answer: 'En katt', answerCard: { id: 'child-05', symbol: '🐈' }, ...extra }} />)

it('visar varje val med bild och text och nissarna under', () => {
  const tv = outcome({ correct: [2], wrong: [{ id: 'child-08', text: 'En fågel som flyger', symbol: '🐦', seats: [3, 4] }] })
  const [right, wrong] = tv.split('<li class="charad-val-kort').slice(1)
  expect(right).toContain('child-05.webp')
  expect(text(right!)).toContain('Det var: En katt')
  expect(text(right!)).toContain('Bo')
  expect(wrong).toContain('child-08.webp')
  expect(text(wrong!)).toContain('En fågel som flyger')
  expect(text(wrong!)).toContain('Cim')
  expect(wrong).toContain('aria-label="Valde En fågel som flyger"')
})

it('tre på samma val visas som hela nissar, fyra eller fler som ansikten', () => {
  const three = outcome({ correct: [2, 3, 4], wrong: [] })
  expect(three).toContain('charad-nisse')
  expect(three).not.toContain('charad-ansikten')
  const four = outcome({ correct: [2], wrong: [{ id: 'child-08', text: 'En fågel som flyger', symbol: '🐦', seats: [3, 4, 5, 6] }] })
  expect(four).toContain('charad-ansikten')
})

it('poängen förklaras i ett sammanhängande stycke', () => {
  const tv = outcome({ correct: [2], wrong: [], payouts: [50, 50, 0, 0] })
  expect(tv.match(/charad-poang/g)).toHaveLength(1)
  expect(text(tv.split('charad-poang')[1]!)).toContain('Julcharaderna är slut. Den som har visat får lika mycket som den som gissat bäst.')
})

it('lagens utfall visar vem som valde vad', () => {
  const tv = html({ finished: true, acts: [
    { team: 1, actor: 1, correct: [2], answer: 'Stöpa ljus', wrong: [{ id: 'child-08', text: 'En fågel som flyger', symbol: '🐦', seats: [4] }] },
    { team: 2, actor: 3, correct: [], answer: 'Baka knäck', wrong: [] }
  ] })
  expect(tv).toContain('aria-label="Valde En fågel som flyger"')
  expect(tv).toContain('aria-label="Rätt gissat"')
})

it('säger spelarens eget namn om den som visar, och skriver det före nissenamnet i listorna', () => {
  expect(text(html({ actor: 2 }))).toContain('Robin visar')
  expect(html({ correct: [2] })).toContain('<span class="namn-eget">Robin </span>')
})
