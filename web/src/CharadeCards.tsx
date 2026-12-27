import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'

type Card = NonNullable<MinigameView['cards']>[number]

// Sekunder kvar av låset efter ett fel tryck. Ett nytt fel har ett nytt id och börjar om.
export function useLock(lock: MinigameView['lock']) {
  const [left, setLeft] = useState({ id: lock?.id, seconds: Math.ceil((lock?.ms ?? 0) / 1000) })
  useEffect(() => {
    if (!lock) return
    const end = Date.now() + lock.ms
    const update = () => setLeft({ id: lock.id, seconds: Math.max(0, Math.ceil((end - Date.now()) / 1000)) })
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [lock?.id, lock?.ms])
  if (!lock) return 0
  return left.id === lock.id ? left.seconds : Math.ceil(lock.ms / 1000)
}

/** Gissarens bildkort (#906). Under låset efter ett fel tryck visas inga alternativ alls. */
export function CharadeCards({ cards, lock, guess }: { cards: Card[], lock: MinigameView['lock'], guess: (card: string) => void }) {
  const seconds = useLock(lock)
  if (seconds > 0) return (
    <div className="kort-last">
      <p role="status"><span className="kort-kryss" aria-hidden="true">✖</span> Fel svar. Vänta en stund.</p>
      <span role="timer">{seconds} s</span>
    </div>
  )
  return (
    <div className="kort-rutnat" role="group" aria-label="Vad visas?">
      {cards.map(card => (
        <button key={card.id} type="button" className="kort" aria-label={card.text} onClick={() => guess(card.id)}>
          <span className="kort-bild" aria-hidden="true">
            <span>{card.symbol}</span>
            {/* Bilden läggs ovanpå symbolen när filen finns: web/public/charader/<id>.webp. */}
            <img src={`/charader/${card.id}.webp`} alt="" onError={event => { event.currentTarget.hidden = true }} />
          </span>
          <span>{card.text}</span>
        </button>
      ))}
    </div>
  )
}
