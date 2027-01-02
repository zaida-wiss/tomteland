import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bildplats, Bildrad, Collage, ReaktionMobil, ReaktionTv, Rostlista, Utfall, type ZoomStage } from './Reaktionsfoto'

const shot = 'data:image/jpeg;base64,AAAA'
const other = 'data:image/jpeg;base64,BBBB'
const none = { current: null }
const stage = {} as ZoomStage
const nothing = () => {}

// #833: den tagna bilden tar kamerabildens plats. Kameran syns inte samtidigt.
it('visar kamerabilden när ingen bild är tagen', () => {
  const markup = renderToStaticMarkup(<Bildplats video={none} preview={none} stage={stage} onLoaded={nothing} />)
  expect(markup).toContain('<canvas')
  expect(markup).not.toContain('<img')
})

it('visar den tagna bilden på kamerabildens plats i stället för kameran', () => {
  const markup = renderToStaticMarkup(<Bildplats photo={shot} video={none} preview={none} stage={stage} onLoaded={nothing} />)
  expect(markup).toContain(`src="${shot}"`)
  expect(markup).not.toContain('<canvas')
})

// #833: flera bilder per fras. Raden under kamerabilden visar alla, och den som visas stort är markerad.
it('visar alla tagna bilder i en rad under kamerabilden, med den valda markerad', () => {
  const markup = renderToStaticMarkup(<Bildrad photos={[shot, other]} chosen={1} onPick={nothing} />)
  expect(markup).toContain('role="group"')
  expect(markup.match(/<button/g)).toHaveLength(2)
  expect(markup.indexOf(`src="${shot}"`)).toBeLessThan(markup.indexOf(`src="${other}"`))
  expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1)
})

it('visar ingen rad när ingen bild är tagen', () => {
  expect(renderToStaticMarkup(<Bildrad photos={[]} chosen={0} onPick={nothing} />)).toBe('')
})

// #929: frasen på TV:n går att få uppläst.
it('TV:n har en ljudknapp vid frasen', () => {
  const markup = renderToStaticMarkup(<ReaktionTv reaction={{ stage: 'countdown', phrase: 'En fras', clip: 'reaktion-1', remaining: 10000, round: 1, rounds: 6 }} fetchPhotos={async () => []} />)
  expect(markup).toContain('aria-label="Läs upp"')
})

// #1408: man ser vad man ska reagera på i mobilen. #1407: och kan få det uppläst.
it('mobilen visar frasen med en ljudknapp före och medan man tar bilder', () => {
  for (const stage of ['countdown', 'photos'] as const) {
    const markup = renderToStaticMarkup(<ReaktionMobil reaction={{ stage, phrase: 'En fras', clip: 'reaktion-1', remaining: 10000, round: 1, rounds: 6, me: { sent: false } }} send={async () => true} vote={nothing} />)
    expect(markup).toContain('En fras')
    expect(markup).toContain('aria-label="Läs upp"')
    // Frasen är ingen hemlighet.
    expect(markup).not.toContain('hörlurar')
  }
})

it('frågan under röstningen har en ljudknapp i mobilen, men inte på TV:n där collaget behöver platsen', () => {
  const voting = { stage: 'voting', phrase: 'En fras', clip: 'reaktion-1', remaining: 40000, round: 1, rounds: 6 } as const
  const phone = renderToStaticMarkup(<ReaktionMobil reaction={{ ...voting, me: { sent: true, voted: false, candidates: [2] } }} send={async () => true} vote={nothing} />)
  expect(phone).toContain('aria-label="Läs upp"')
  expect(renderToStaticMarkup(<ReaktionTv reaction={voting} fetchPhotos={async () => []} />)).not.toContain('Läs upp')
})

// #531: ett juligt collage medan man röstar. Varje foto har en guldram, ett klistermärke och nissenamnet.
it('30 foton ger 30 ramar med namn', () => {
  const photos = Array.from({ length: 30 }, (_, i) => ({ seat: i + 1, photo: shot }))
  const markup = renderToStaticMarkup(<Collage photos={photos} />)
  expect(markup.match(/<figure/g)).toHaveLength(30)
  for (const { seat } of photos) expect(markup).toContain(`>Nisse ${seat}</figcaption>`)
  expect(markup.match(/class="klister/g)).toHaveLength(30)
})

it('två ramar intill varandra ser olika ut', () => {
  const photos = Array.from({ length: 12 }, (_, i) => ({ seat: i + 1, photo: shot }))
  const looks = [...renderToStaticMarkup(<Collage photos={photos} />).matchAll(/<figure class="([^"]+)"/g)].map(m => m[1])
  looks.forEach((look, i) => { if (i) expect(look).not.toBe(looks[i - 1]) })
})

// #530: mobilen visar bara namn, aldrig foton.
it('röstlistan visar bara namnen på dem som har en bild', () => {
  const markup = renderToStaticMarkup(<Rostlista candidates={[2, 3]} names={['Kim', 'Bo', 'Alex']} vote={nothing} />)
  expect(markup).toContain('Bo')
  expect(markup).toContain('Alex')
  expect(markup).not.toContain('Kim')
  expect(markup).not.toContain('<img')
  expect(markup.match(/<button/g)).toHaveLength(2)
})

it('den som har röstat ser väntevyn', () => {
  const markup = renderToStaticMarkup(<ReaktionMobil reaction={{ stage: 'voting', phrase: 'En fras', clip: 'reaktion-1', round: 1, rounds: 6, me: { sent: true, voted: true, candidates: [2] } }} send={async () => true} vote={nothing} />)
  expect(markup).toContain('Ditt svar är inskickat')
  expect(markup).toContain('Titta på TV:n.')
  expect(markup).not.toContain('<button')
})

it('utfallet visar plats, namn, röster och tomtepengar', () => {
  const markup = renderToStaticMarkup(<Utfall names={['Kim', 'Bo']} results={[{ seat: 2, votes: 7, place: 1, amount: 60 }, { seat: 1, votes: 1, place: 2, amount: 40 }]} />)
  expect(markup.indexOf('Bo')).toBeLessThan(markup.indexOf('Kim'))
  expect(markup).toContain('7 röster')
  expect(markup).toContain('1 röst<')
  expect(markup).toContain('+60')
})

// #592: hemliga val ligger i blandad ordning på varje telefon, med samma funktion som Would you rather.
it('röstlistan ligger i blandad ordning', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const markup = renderToStaticMarkup(<Rostlista candidates={[1, 2, 3]} names={['Kim', 'Bo', 'Alex']} vote={nothing} />)
  random.mockRestore()
  expect(markup.match(/Kim|Bo|Alex/g)).toEqual(['Bo', 'Alex', 'Kim'])
})
