import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { GissaTidenMobil } from './GissaTiden'
import { SorteringskampenMobil } from './Sorteringskampen'
import { SakerPaDetMobil, SakerPaDetTv } from './SakerPaDet'

// #1262: alla tidtagningar har samma knappar. Grön Start och röd Stopp, med symbol och synligt namn.
const challenge = { text: 'Säg 5 djur', seconds: 30, hold: false }
const gissa = (start?: true, stage: 'countdown' | 'running' = 'running') => renderToStaticMarkup(
  <GissaTidenMobil timing={{ stage, stopped: [], me: { stopped: false, ...start && { start } } }} begin={() => {}} stop={() => {}} redo={() => {}} />)
const sortera = (start?: true, stage: 'countdown' | 'running' = 'running') => renderToStaticMarkup(
  <SorteringskampenMobil sorting={{ stage, me: { stopped: false, ...start ? { start } : { ms: 1000 } } }} begin={() => {}} stop={() => {}} />)
const saker = (bet: object) => renderToStaticMarkup(
  <SakerPaDetMobil bet={{ stage: 'ready', actor: 1, challenge, mine: true, ...bet }} begin={() => {}} stop={() => {}} missed={() => {}} />)
const knappar = (html: string) => [...html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)].filter(([, attributes]) => attributes!.includes('klockknapp'))

function knapp(html: string, kind: 'start' | 'stopp', label: string) {
  const found = knappar(html)
  expect(found).toHaveLength(1)
  const [, attributes, content] = found[0]!
  expect(attributes).toContain('klockknapp-' + kind)
  // Färg är aldrig ensam signal: en symbol och ett synligt namn.
  expect(content).toMatch(new RegExp(`<svg[^>]*aria-hidden="true".*</svg>${label}$`))
}

it('barnet får grön Start i alla tidtagningar', () => {
  for (const html of [gissa(true), sortera(true), saker({ start: true })]) knapp(html, 'start', 'Start')
})

it('den vuxna har bara röd Stopp', () => {
  for (const html of [gissa(), sortera(), saker({ stage: 'running' })]) knapp(html, 'stopp', 'Stopp')
  knapp(saker({ stage: 'running', challenge: { ...challenge, hold: true } }), 'stopp', 'Jag missade')
})

it('Start går inte att trycka på under nedräkningen', () => {
  expect(gissa(true, 'countdown')).toContain('disabled')
  expect(sortera(true, 'countdown')).toContain('disabled')
})

it('den vuxna ser att klockan i Säker på det? går igång själv, utan knapp', () => {
  const html = saker({ startsIn: 7000 })
  expect(knappar(html)).toHaveLength(0)
  expect(html).toContain('Klockan startar av sig själv')
  expect(html).toMatch(/role="timer"[^>]*>7</)
})

it('TV:n visar nedräkningen till den vuxnas klocka', () => {
  const html = renderToStaticMarkup(<SakerPaDetTv bet={{ stage: 'ready', actor: 1, challenge, startsIn: 9000 }} />)
  expect(html).toContain('Klockan startar av sig själv')
  expect(html).toMatch(/role="timer"[^>]*>9</)
})

it('Start är grön och Stopp röd', () => {
  const css = readFileSync(new URL('./klockknapp.css', import.meta.url), 'utf8')
  expect(css).toMatch(/\.klockknapp-start[^{]*\{[^}]*background: #1b6e3c/)
  expect(css).toMatch(/\.klockknapp-stopp[^{]*\{[^}]*background: #8b1e20/)
})
