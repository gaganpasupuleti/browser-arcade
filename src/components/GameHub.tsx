import { useState } from 'react'
import { useAudio } from '../audio/useAudio'
import { SHARE_URL } from '../config'
import { GameCard } from './GameCard'

export type GameId = 'snake' | 'sudoku' | 'tictactoe'

type Props = {
  onSelect: (game: GameId) => void
}

const GAMES: { id: GameId; icon: string; title: string; description: string }[] = [
  {
    id: 'snake',
    icon: '◎',
    title: 'Snake',
    description: 'Neon grid chase — eat, grow, survive.',
  },
  {
    id: 'sudoku',
    icon: '▦',
    title: 'Sudoku',
    description: 'Glass-board logic with hints and check.',
  },
  {
    id: 'tictactoe',
    icon: '✦',
    title: 'Tic-Tac-Toe',
    description: 'Glow strikes — 2P or vs AI.',
  },
]

export function GameHub({ onSelect }: Props) {
  const { playSelect, unlockAudio } = useAudio()
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
    <section className="share-card" aria-label="Share with friends">
      <div className="share-card__text">
        <h2 className="share-card__title">Share Arcade</h2>
        <p className="share-card__url">
          <a href={SHARE_URL} target="_blank" rel="noreferrer">
            {SHARE_URL.replace('https://', '')}
          </a>
        </p>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => void copyLink()}>
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
      <img
        className="share-card__qr"
        src="/arcade-share-qr.png"
        width={140}
        height={140}
        alt="QR code — scan to open Arcade"
      />
    </section>
    <div className="hub-grid">
      {GAMES.map((g) => (
        <GameCard
          key={g.id}
          gameId={g.id}
          icon={g.icon}
          title={g.title}
          description={g.description}
          onClick={() => {
            unlockAudio()
            playSelect()
            onSelect(g.id)
          }}
        />
      ))}
    </div>
    </>
  )
}