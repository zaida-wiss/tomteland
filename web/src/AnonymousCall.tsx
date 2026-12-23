// Anonymt tips på mobilen (#323). Skärmen ser ut som ett samtal och visar aldrig vem som ringer.
export function AnonymousCall({ onAnswer }: { onAnswer: () => void }) {
  return (
    <section className="anonymous-call" aria-live="polite">
      <svg className="anonymous-call-avatar" role="img" aria-label="Tomteluva" viewBox="0 0 64 64" width="96" height="96">
        <path d="M8 56 L32 8 L56 56 Z" fill="#c62828" />
        <circle cx="32" cy="8" r="6" fill="#ffffff" />
        <rect x="6" y="52" width="52" height="8" rx="4" fill="#ffffff" />
      </svg>
      <h2>Anonym Nisse ringer</h2>
      <div className="anonymous-call-buttons">
        <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}>📞</button>
        <button type="button" className="call-decline" aria-label="Lägg på" disabled>📵</button>
      </div>
    </section>
  )
}
