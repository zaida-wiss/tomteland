// Håller skärmen tänd medan spelet pågår (beslut 2026-12-19, #31):
// 1. skärmlås (Screen Wake Lock) där webbläsaren stöder och tillåter det,
// 2. annars en osynlig, ljudlös video i en loop,
// 3. annars en uppmaning till spelaren om att stänga av automatiskt skärmlås.
import webm from './awake.webm'
import mp4 from './awake.mp4'

let wanted = false
let busy = false
let lock: WakeLockSentinel | undefined
let video: HTMLVideoElement | undefined
let report: (failed: boolean) => void = () => {}

async function acquire() {
  if (!wanted || busy || lock || document.visibilityState !== 'visible') return
  if (video && !video.paused && !('wakeLock' in navigator)) return
  busy = true
  try {
    if (!(await requestLock())) await playVideo()
  } finally {
    busy = false
  }
}

async function requestLock() {
  if (!('wakeLock' in navigator)) return false
  try {
    const sentinel = await navigator.wakeLock.request('screen')
    // Webbläsaren släpper låset när sidan döljs, till exempel vid appbyte.
    sentinel.addEventListener('release', () => {
      if (lock !== sentinel) return
      lock = undefined
      // Släpps låset av webbläsaren medan sidan är synlig, till exempel i batterisparläge, begär vi det igen strax.
      window.setTimeout(() => void acquire(), 500)
    })
    lock = sentinel
    if (!wanted) void sentinel.release()
    return true
  } catch {
    // Till exempel nekat i batterisparläge.
    return false
  }
}

async function playVideo() {
  video ??= createVideo()
  try {
    await video.play()
    if (!wanted) video.pause()
    report(false)
  } catch {
    report(true)
  }
}

function createVideo() {
  const element = document.createElement('video')
  element.muted = true
  element.loop = true
  element.playsInline = true
  element.setAttribute('playsinline', '')
  element.setAttribute('aria-hidden', 'true')
  element.className = 'awake'
  for (const [src, type] of [[webm, 'video/webm'], [mp4, 'video/mp4']]) {
    const source = document.createElement('source')
    Object.assign(source, { src, type })
    element.append(source)
  }
  document.body.append(element)
  return element
}

document.addEventListener('visibilitychange', () => void acquire())
// Ett tryck räknas som användaråtgärd. Webbläsare som nekat låset eller videon tidigare kan då tillåta det.
document.addEventListener('pointerdown', () => void acquire(), { passive: true })

export function keepAwake(active: boolean, onFailed: (failed: boolean) => void) {
  wanted = active
  report = onFailed
  if (active) return void acquire()
  void lock?.release()
  video?.pause()
  report(false)
}
