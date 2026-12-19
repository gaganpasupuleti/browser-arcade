import { useState } from 'react'
import { AppShell } from './components/AppShell'
import { GameHub, type GameId } from './components/GameHub'
import { SnakeGame } from './games/snake/SnakeGame'
import { SudokuGame } from './games/sudoku/SudokuGame'
import { TicTacToeGame } from './games/tictactoe/TicTacToeGame'

type View = 'hub' | GameId

const SUBTITLES: Record<View, string | undefined> = {
  hub: 'Pick a game to play',
  snake: 'Snake',
  sudoku: 'Sudoku',
  tictactoe: 'Tic-Tac-Toe',
}

export default function App() {
  const [view, setView] = useState<View>('hub')

  return (
    <AppShell
      showBack={view !== 'hub'}
      onBack={() => setView('hub')}
      subtitle={SUBTITLES[view]}
    >
      {view === 'hub' && <GameHub onSelect={setView} />}
      {view === 'snake' && <SnakeGame />}
      {view === 'sudoku' && <SudokuGame />}
      {view === 'tictactoe' && <TicTacToeGame />}
    </AppShell>
  )
}