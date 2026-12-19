export type Cell = 'X' | 'O' | null
export type Board = Cell[]
export type GameMode = 'two-player' | 'ai'

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export function emptyBoard(): Board {
  return Array(9).fill(null)
}

export function getWinner(board: Board): Cell | 'draw' | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }
  if (board.every((c) => c !== null)) return 'draw'
  return null
}

export function getWinningLine(board: Board): number[] | null {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return line
    }
  }
  return null
}

export function nextPlayer(board: Board): 'X' | 'O' {
  const xs = board.filter((c) => c === 'X').length
  const os = board.filter((c) => c === 'O').length
  return xs > os ? 'O' : 'X'
}

function minimax(board: Board, isMax: boolean, ai: 'X' | 'O', human: 'X' | 'O'): number {
  const result = getWinner(board)
  if (result !== null) {
    if (result === 'draw') return 0
    return result === ai ? 10 : -10
  }

  if (isMax) {
    let best = -Infinity
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = ai
        best = Math.max(best, minimax(board, false, ai, human))
        board[i] = null
      }
    }
    return best
  }
  let best = Infinity
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = human
      best = Math.min(best, minimax(board, true, ai, human))
      board[i] = null
    }
  }
  return best
}

/** AI plays as O by default; unbeatable minimax. */
export function bestMove(board: Board, ai: 'X' | 'O' = 'O'): number {
  const human: 'X' | 'O' = ai === 'X' ? 'O' : 'X'
  let bestIdx = -1
  let bestScore = -Infinity
  const isMax = ai === nextPlayer(board)

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = ai
      const s = minimax(board, !isMax, ai, human)
      board[i] = null
      if (s > bestScore) {
        bestScore = s
        bestIdx = i
      }
    }
  }
  return bestIdx
}