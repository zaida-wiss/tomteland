import { useEffect, useState } from 'react'
import { createCallVoice, type CallSound } from './callVoice'

// Samtalets röst i en vy. Tystnar när samtalet försvinner från skärmen.
export function useCallVoice() {
  const [sound, setSound] = useState<CallSound>({ playing: false, failed: false })
  const [voice] = useState(() => createCallVoice({ onChange: setSound }))
  useEffect(() => () => voice.stop(), [voice])
  return { voice, sound }
}
