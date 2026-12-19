import type { GameId } from './GameHub'

type Props = {
  gameId: GameId
  icon: string
  title: string
  description: string
  onClick: () => void
}

function CardArt({ gameId }: { gameId: GameId }) {
  if (gameId === 'snake') {
    return (
      <svg viewBox="0 0 88 88" fill="none" aria-hidden>
        <rect x="8" y="8" width="72" height="72" rx="12" fill="currentColor" opacity="0.08" />
        <path
          d="M20 52 Q32 20 52 28 T72 44"
          stroke="var(--teal)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="68" cy="40" r="6" fill="var(--pink)" />
      </svg>
    )
  }
  if (gameId === 'sudoku') {
    return (
      <svg viewBox="0 0 88 88" fill="none" aria-hidden>
        <rect x="14" y="14" width="60" height="60" rx="8" stroke="var(--accent)" strokeWidth="2" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={18 + c * 20}
              y={18 + r * 20}
              width="16"
              height="16"
              rx="3"
              fill="var(--accent)"
              opacity={0.12 + (r + c) * 0.08}
            />
          )),
        )}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden>
      <g stroke="var(--border)" strokeWidth="2">
        {[0, 1, 2].map((i) => (
          <line key={`v${i}`} x1={28 + i * 16} y1="20" x2={28 + i * 16} y2="68" />
        ))}
        {[0, 1, 2].map((i) => (
          <line key={`h${i}`} x1="20" y1={28 + i * 16} x2="68" y2={28 + i * 16} />
        ))}
      </g>
      <text x="32" y="42" fill="var(--accent)" fontSize="14" fontWeight="700">
        X
      </text>
      <circle cx="52" cy="52" r="6" stroke="var(--pink)" strokeWidth="3" />
    </svg>
  )
}

export function GameCard({ gameId, icon, title, description, onClick }: Props) {
  return (
    <button type="button" className={`game-card game-card--${gameId}`} onClick={onClick}>
      <span className="game-card__glow" aria-hidden />
      <span className="game-card__art">
        <CardArt gameId={gameId} />
      </span>
      <span className="game-card__icon" aria-hidden>
        {icon}
      </span>
      <h2 className="game-card__title">{title}</h2>
      <p className="game-card__desc">{description}</p>
    </button>
  )
}