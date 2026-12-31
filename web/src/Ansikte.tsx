import { ElfPortrait } from './ElfPortrait'
import type { Profiles } from './GissningsVal'
import './ansikte.css'

// Spelarens ansikte som en stor bild i mysteriets vyer (#1184). Namnet står alltid i text bredvid.
export function Ansikte({ seat, profiles }: { seat: number, profiles?: Profiles }) {
  const profile = profiles?.find(p => p.seat === seat)
  return profile?.id ? <span className="mysterie-ansikte" aria-hidden="true">
    <ElfPortrait id={profile.id} face={profile.face} photo={profile.photo} view="head" />
  </span> : null
}
