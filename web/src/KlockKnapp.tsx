import './klockknapp.css'

// Alla tidtagningar har samma knappar (#1262): grön Start och röd Stopp. Symbolen och texten bär beskedet utan färg.
const symbols = { start: 'M7 4v16l13-8Z', stopp: 'M6 6h12v12H6Z' }

export function KlockKnapp({ kind, label = kind === 'start' ? 'Start' : 'Stopp', disabled, waiting, onClick }: {
  kind: keyof typeof symbols, label?: string, disabled?: boolean, waiting?: boolean, onClick: () => void
}) {
  return (
    <button className={'klockknapp klockknapp-' + kind + ' nasta'} disabled={disabled} aria-disabled={waiting} onClick={() => { if (!waiting) onClick() }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={symbols[kind]} /></svg>{label}
    </button>
  )
}
