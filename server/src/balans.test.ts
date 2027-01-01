import { describe, expect, it } from 'vitest'
import { MAX_POINTS, average, accuracyPoints, challengeReward, parcelPoints, racePoints, sharedPoints, timePoints, votePoints, wordPoints, WYR_POINTS } from './timePoints.js'

// Ägaren 2026-12-30 (#1241, #1242): alla minispel ger poäng efter hur rätt eller snabb man är, och ungefär lika många.
// Testgräns: poängreglerna i timePoints.ts. Att spelen använder dem testas i spelens egna tester.
const questions = 8
const wyr = (answers: number, hits: number, guessed: number) => answers * WYR_POINTS.answer + hits * WYR_POINTS.hit + guessed * WYR_POINTS.guessed

// Bästa och typiska resultat för en spelare i ett helt minispel.
const GAMES: Record<string, { best: number, typical: number }> = {
  // Det man gissat, och hälften av bästa gissningen när man visar eller ritar (#1397): rätt efter 40 sekunder, tre av fyra gånger.
  julcharader: { best: sharedPoints(8 * 80 + 40, 8, 1), typical: sharedPoints(6 * timePoints(40000, 120000) + 35, 8, 1) },
  'rita-gissa': { best: sharedPoints(5 * 80 + 40, 5, 1), typical: sharedPoints(4 * timePoints(30000, 120000) + 35, 5, 1) },
  sorteringskampen: { best: timePoints(0, 360000), typical: timePoints(150000, 360000) },
  ballongtavling: { best: timePoints(0, 360000), typical: timePoints(120000, 360000) },
  // Skären ger upp till 40 och tiden upp till 40 (#1396). Snabbast möjliga är 20 diagonala skär på ungefär 10 sekunder.
  skridskolopp: { best: racePoints(40, 10000, 150000), typical: racePoints(40, 45000, 150000) },
  skridskor: { best: average(6 * timePoints(0, 60000), 6), typical: average(5 * timePoints(30000, 60000), 6) },
  'gissa-tiden': { best: accuracyPoints(0), typical: accuracyPoints(20000) },
  bokstavsgroten: { best: wordPoints(40, false), typical: wordPoints(12, false) },
  'bokstavsgroten, barn': { best: wordPoints(16, true), typical: wordPoints(9, true) },
  reaktionsfoto: { best: votePoints(12, 12), typical: votePoints(5, 12) },
  'saker-pa-det': { best: 3 * challengeReward(3), typical: 2 * challengeReward(3) },
  paketet: { best: parcelPoints(90, 90), typical: parcelPoints(55, 90) },
  'would-you-rather': { best: wyr(questions, questions, questions), typical: wyr(questions, 3, 3) }
}

describe('alla minispel ger ungefär lika många poäng', () => {
  it.each(Object.entries(GAMES))('%s: bäst 75–80 och typiskt 35–70', (_, { best, typical }) => {
    expect(best).toBeGreaterThanOrEqual(75)
    expect(best).toBeLessThanOrEqual(MAX_POINTS)
    expect(typical).toBeGreaterThanOrEqual(35)
    expect(typical).toBeLessThanOrEqual(70)
  })

  it('mer rätt eller snabbare ger aldrig färre poäng', () => {
    for (let i = 1; i <= 40; i++) {
      expect(wordPoints(i, false)).toBeGreaterThanOrEqual(wordPoints(i - 1, false))
      expect(accuracyPoints(i * 1000)).toBeLessThanOrEqual(accuracyPoints((i - 1) * 1000))
      expect(votePoints(i, 40)).toBeGreaterThanOrEqual(votePoints(i - 1, 40))
      expect(parcelPoints(i, 40)).toBeGreaterThanOrEqual(parcelPoints(i - 1, 40))
    }
  })

  it('den som inte klarade något får noll', () => {
    expect([average(0, 0), wordPoints(0, false), parcelPoints(0, 0), parcelPoints(0, 30)]).toEqual([0, 0, 0, 0])
  })
})
