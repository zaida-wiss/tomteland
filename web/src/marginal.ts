import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Marginalens symboler ritas direkt i main. Panelens glas (backdrop-filter) gör annars att ”fixed” räknas
// från panelen, så att symbolerna hamnar mitt på skärmen (#441). Utan webbläsare ritas de där de står.
export const iMarginalen = (symbol: ReactNode) =>
  typeof document === 'undefined' ? symbol : createPortal(symbol, document.querySelector('main')!)
