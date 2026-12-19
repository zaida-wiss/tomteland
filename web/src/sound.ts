let audio: AudioContext | undefined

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
