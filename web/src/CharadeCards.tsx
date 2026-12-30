import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { useListen } from './useListen'

type Card = { id: string, text: string, clip: string, symbol?: string, picture?: boolean }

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

// Bilden läggs ovanpå symbolen när filen finns: web/public/<folder>/<id>.webp. Frasen står i text intill.
export function CardPicture({ id, symbol, folder = 'charader' }: { id: string, symbol?: string, folder?: string }) {
  return (
    <span className="kort-bild" aria-hidden="true">
      <span>{symbol}</span>
      <img key={id} src={`/${folder}/${id}.webp`} alt="" onError={event => { event.currentTarget.hidden = true }} />
    </span>
  )
}

/**
 * Gissarens bildkort (#906), också i Rita-gissa. Under låset efter ett fel tryck visas inga alternativ alls.
 * Med `folder` visas bilden bara för de kort som har en; utan bild står bara ordet.
 */
export function CharadeCards({ cards, lock, guess, folder, label = 'Vad visas?', child }: { child?: boolean, cards: Card[], lock: MinigameView['lock'], guess: (card: string) => void, folder?: string, label?: string }) {
  const seconds = useLock(lock)
  const { listen, playing, failed, stop } = useListen()
  // Under låset finns inga kort, så då ska inget kort heller höras.
  useEffect(() => { if (seconds > 0) stop() }, [seconds > 0])
  if (seconds > 0) return (
    <div className="kort-last">
      <p role="status"><span className="kort-kryss" aria-hidden="true">✖</span> Fel svar. Vänta en stund.</p>
      <span role="timer">{seconds} s</span>
    </div>
  )
  return (
    <div className="kort-rutnat" role="group" aria-label={label}>
      {cards.map(card => (
        <div key={card.id} className="kort-plats">
          <button type="button" className="kort" aria-label={card.text} onClick={() => guess(card.id)}>
            {(!folder || card.picture) && <CardPicture id={card.id} symbol={card.symbol} folder={folder} />}
            <span>{card.text}</span>
          </button>
          {/* #928: en egen knapp utanför kortet, så att den som vill höra frasen aldrig gissar av misstag.
              Bara för den som spelar som barn (#1194). */}
          {child && <button type="button" className="symbol-button kort-lyssna" aria-label={`Lyssna på: ${card.text}`} title={`Lyssna på: ${card.text}`} onClick={() => listen(card.clip)}>
            <Icon name={playing === card.clip ? 'stop' : 'sound'} />
          </button>}
        </div>
      ))}
      {child && failed && <p role="status" className="kort-ljudfel">Kunde inte spela upp.</p>}
    </div>
  )
}
