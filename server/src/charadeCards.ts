// Bildkorten i julcharader (#906): en symbol per fras, i samma ordning som fraslistorna i charades.ts.
// Kortets id är `<lista>-<nr>` (child-05), och en bild läggs in som web/public/charader/<id>.webp utan kodändring.
export type CardList = 'family' | 'traditional' | 'playful' | 'child'

export const cardSymbols: Record<CardList, string[]> = {
  family: ['❄️', '🎄', '🛷', '🎁', '⛄', '🍪', '🕯️', '⛸️', '🎀', '🧦', '💃', '🧹', '☕', '🌲', '📅', '👼', '📝', '🌰', '🧆', '🧩', '🦌', '👑', '🤫', '⛷️', '🧥', '⏳', '🏠', '📺', '🍊', '📸'],
  traditional: ['🦌', '⭐', '🥛', '🥕', '🎅', '👑', '🥣', '🌰', '🥣', '🍞', '🕯️', '🪓', '🔔', '🍖', '🌿', '🎁', '📜', '🍬', '🧺', '🌲', '🪮', '🌾', '🥐', '🕯️', '🌟', '🪵', '🎹', '📜', '🐟', '💃'],
  playful: ['🍪', '🍖', '🤧', '🎄', '🛁', '🏠', '☀️', '💃', '🛝', '🧆', '🚗', '👖', '🦷', '🐈', '🧦', '💥', '😬', '🏃', '👞', '🥐', '👃', '🧀', '🤭', '🤼', '🛏️', '🍴', '🩹', '📣', '🎈', '🤢'],
  child: ['🎅', '🦌', '⛄', '🥷', '🐈', '🐧', '🐻‍❄️', '🐦', '🐇', '👼', '❄️', '🐻', '🚂', '🐕', '👀', '🥣', '🪥', '😴', '🥶', '💃', '⚪', '🎂', '🕯️', '🧤', '🥤', '🌨️', '📦', '🎄', '🧊', '👋']
}
