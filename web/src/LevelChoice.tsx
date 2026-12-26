import type { Level } from '@tomteland/shared'

// En stor och en liten nisse: formen visar skillnaden även utan text och färg.
const levels: { level: Level, text: string, size: number }[] = [{ level: 'adult', text: 'Vuxen', size: 40 }, { level: 'child', text: 'Barn', size: 26 }]

/** Vuxen eller barn (#544). Inget är förvalt. `missing` ger grön kant och text när man försöker gå vidare utan att ha valt. */
export function LevelChoice({ level, choose, missing }: { level?: Level, choose: (level: Level) => void, missing?: boolean }) {
  return (
    <div role="group" aria-label="Vuxen eller barn" aria-describedby={missing ? 'level-missing' : undefined} className={'level-choice' + (missing ? ' missing' : '')}>
      {levels.map(option => (
        <button key={option.level} type="button" aria-pressed={level === option.level} onClick={() => choose(option.level)}>
          <svg viewBox="0 0 24 40" height={option.size} aria-hidden="true">
            <path d="M12 1 19 14H5ZM12 14a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM5 39l2-12h10l2 12Z" />
          </svg>
          <span>{level === option.level && <span aria-hidden="true">✓ </span>}{option.text}</span>
        </button>
      ))}
    </div>
  )
}
