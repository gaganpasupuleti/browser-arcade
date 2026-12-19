import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../../audio/AudioProvider'
import {
  bestMove,
  emptyBoard,
  getWinner,
  getWinningLine,
  nextPlayer,
  type Board,
  type GameMode,
} from './tictactoeLogic'
import './tictactoe.css'

export function TicTacToeGame() {
  const { playPlaceX, playPlaceO, playWin, playMove } = useAudio()
  const [mode, setMode] = useState<GameMode>('two-player')
  const [board, setBoard] = useState<Board>(() => emptyBoard())
  const [popIndex, setPopIndex] = useState<number | null>(null)
  const prevWinnerRef = useRef<ReturnType<typeof getWinner>>(null)

  const winner = getWinner(board)
  const winLine = getWinningLine(board)
  const turn = nextPlayer(board)
  const gameEnded = winner !== null

  const reset = useCallback(() => {
    setBoard(emptyBoard())
    setPopIndex(null)
    prevWinnerRef.current = null
  }, [])

  const play = useCallback(
    (index: number) => {
      if (board[index] !== null || gameEnded) return
      if (mode === 'ai' && turn === 'O') return

      if (turn === 'X') playPlaceX()
      else playPlaceO()

      const next = [...board] as Board
      next[index] = turn
      setBoard(next)
      setPopIndex(index)
      window.setTimeout(() => setPopIndex(null), 350)
    },
    [board, gameEnded, mode, turn, playPlaceX, playPlaceO],
  )

  useEffect(() => {
    if (mode !== 'ai' || gameEnded || turn !== 'O') return
    const t = window.setTimeout(() => {
      const idx = bestMove(board, 'O')
      if (idx >= 0) {
        playPlaceO()
        setBoard((b) => {
          const n = [...b] as Board
          n[idx] = 'O'
          return n
        })
        setPopIndex(idx)
        window.setTimeout(() => setPopIndex(null), 350)
      }
    }, 400)
    return () => clearTimeout(t)
  }, [board, mode, gameEnded, turn, playPlaceO])

  useEffect(() => {
    if (winner && winner !== 'draw' && winner !== prevWinnerRef.current) {
      playWin()
    }
    if (winner === 'draw' && prevWinnerRef.current !== 'draw') {
      playMove()
    }
    prevWinnerRef.current = winner
  }, [winner, playWin, playMove])

  let status: string
  if (winner === 'draw') status = 'Draw — nice game!'
  else if (winner === 'X') status = 'X wins!'
  else if (winner === 'O') status = 'O wins!'
  else if (mode === 'ai' && turn === 'X') status = 'Your turn (X)'
  else status = `${turn}'s turn`

  return (
    <div className="play-card play-card--ttt">
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Game mode">
          <button
            type="button"
            aria-pressed={mode === 'two-player'}
            onClick={() => {
              setMode('two-player')
              reset()
            }}
          >
            2 players
          </button>
          <button
            type="button"
            aria-pressed={mode === 'ai'}
            onClick={() => {
              setMode('ai')
              reset()
            }}
          >
            vs AI
          </button>
        </div>
        <div className="toolbar__spacer" />
        <button type="button" className="btn btn--primary" onClick={reset}>
          New game
        </button>
      </div>

      <p
        className={`game-status ${winner && winner !== 'draw' ? 'game-status--success' : ''} ${gameEnded && winner === 'draw' ? 'game-status--muted' : ''}`}
      >
        {status}
      </p>

      <div className="ttt-board neon-frame" role="grid" aria-label="Tic-tac-toe board">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`ttt-cell ${cell === 'X' ? 'ttt-cell--x' : ''} ${cell === 'O' ? 'ttt-cell--o' : ''} ${winLine?.includes(i) ? 'ttt-cell--win' : ''} ${popIndex === i ? 'ttt-cell--pop' : ''}`}
            onClick={() => play(i)}
            disabled={cell !== null || gameEnded || (mode === 'ai' && turn === 'O')}
            aria-label={cell ? `Cell ${cell}` : `Empty cell ${i + 1}`}
          >
            <span className="ttt-mark">{cell ?? ''}</span>
          </button>
        ))}
      </div>
    </div>
  )
}