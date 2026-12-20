let audio: AudioContext | undefined
let muted = false

// Ljud av/på (används på TV:n). Av betyder att inga pip spelas.
const listeners = new Set<() => void>()
export function setMuted(value: boolean) { muted = value; listeners.forEach(listener => listener()) }
export function onMuteChange(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener) } }
export function isMuted() { return muted }

// Mobile browsers require the first resume to run in a tap handler.
export function enableBell() {
  try {
    audio ??= new AudioContext()
    void audio.resume().catch(() => {})
  } catch {
    // Visible cues also work without audio or vibration.
  }
}

// Short beep (pip) in the phone. Silently does nothing if sound is not unlocked.
export function beep(frequencies: number[], seconds = 0.25) {
  if (muted) return
  navigator.vibrate?.(frequencies.length > 1 ? [200, 80, 200] : 120)
  if (!audio || audio.state !== 'running') return
  const sound = audio.createOscillator()
  const volume = audio.createGain()
  const time = audio.currentTime
  frequencies.forEach((frequency, index) => sound.frequency.setValueAtTime(frequency, time + index * seconds * 0.7))
  volume.gain.setValueAtTime(0.1, time)
  volume.gain.exponentialRampToValueAtTime(0.001, time + seconds * (1 + frequencies.length * 0.7))
  sound.connect(volume).connect(audio.destination)
  sound.start()
  sound.stop(time + seconds * (1 + frequencies.length * 0.7))
}
