// Läsljuden i Bokstavsgröten (#1222): hur bokstaven låter, inte vad den heter. Se scripts/README.md.
// Vokaler och klusiler läses som ljudskrift. En ensam konsonant som går att hålla ut får modellen inte till,
// så den klipps ur en kort stavelse: `cut` är sekunder i stavelsen, med brus 0 och längd 1.6 (då blir det lika varje gång).
const s = { text: 'assa', cut: [0.29, 0.534], gain: 6 }
const v = { text: 'ava', cut: [0.464, 0.685] }
const k = { text: '[[kˈə]]' }

export const LJUD = {
  a: { text: '[[ˈɑː]]' }, b: { text: '[[bˈə]]' }, c: s, d: { text: '[[dˈə]]' }, e: { text: '[[ˈeː]]' },
  f: { text: 'affa', cut: [0.244, 0.499], gain: 12 }, g: { text: '[[ɡˈə]]' }, h: { text: '[[hˈə]]' }, i: { text: '[[ˈiː]]' },
  j: { text: 'aja', cut: [0.441, 0.65] }, k, l: { text: 'alla', cut: [0.337, 0.604] }, m: { text: 'amma', cut: [0.313, 0.511] },
  n: { text: 'anna', cut: [0.453, 0.673] }, o: { text: '[[ˈuː]]' }, p: { text: '[[pˈə]]' }, q: k,
  r: { text: 'arra', cut: [0.313, 0.592] }, s, t: { text: '[[tˈə]]' }, u: { text: '[[ˈʉː]]' }, v, w: v,
  x: { text: 'axa', cut: [0.244, 0.604], gain: 8 }, y: { text: '[[ˈyː]]' }, z: s, å: { text: '[[ˈoː]]' }, ä: { text: '[[ˈɛː]]' }, ö: { text: '[[ˈøː]]' }
}

const FILNAMN = { å: 'aa', ä: 'ae', ö: 'oe' }
export const klippId = bokstav => `ljud-${FILNAMN[bokstav] ?? bokstav}`

/** Id → det som klippet lästes in från, för voice.mjs. */
export const ljudKlipp = () => Object.fromEntries(Object.entries(LJUD)
  .map(([bokstav, { text, cut, gain }]) => [klippId(bokstav), [text, cut?.join('-'), gain && `${gain}dB`].filter(Boolean).join(' ')]))
