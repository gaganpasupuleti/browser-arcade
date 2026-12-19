import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAudio } from '../../audio/AudioProvider'
import {
  cloneBoard,
  findConflictIndices,
  findWrongIndices,
  firstHintIndex,
  isComplete,
  isGivenMask,
} from './sudokuLogic'
import { pickRandomPuzzle, type Difficulty } from './puzzles'
import './sudoku.css'

const MAX_HINTS = 3

export function SudokuGame() {
  const { playWin, playHint, playMove } = useAudio()
  const wasSolvedRef = useRef(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [puzzlePack, setPuzzlePack] = useState(() => pickRandomPuzzle('easy'))
  const [board, setBoard] = useState(() => cloneBoard(puzzlePack.puzzle))
  const [selected, setSelected] = useState<number | null>(null)
  const [checkMode, setCheckMode] = useState(false)
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS)
  const [hintedCells, setHintedCells] = useState<Set<number>>(() => new Set())

  const given = useMemo(() => isGivenMask(puzzlePack.puzzle), [puzzlePack])
  const conflicts = useMemo(() => (checkMode ? findConflictIndices(board) : new Set<number>()), [board, checkMode])
  const wrong = useMemo(
    () => (checkMode ? findWrongIndices(board, puzzlePack.solution) : new Set<number>()),
    [board, checkMode, puzzlePack.solution],
  )
  const solved = isComplete(board, puzzlePack.solution)

  const loadPuzzle = useCallback((diff: Difficulty) => {
    const p = pickRandomPuzzle(diff)
    setPuzzlePack(p)
    setBoard(cloneBoard(p.puzzle))
    setSelected(null)
    setCheckMode(false)
    setHintsLeft(MAX_HINTS)
    setHintedCells(new Set())
  }, [])

  const resetBoard = useCallback(() => {
    setBoard(cloneBoard(puzzlePack.puzzle))
    setSelected(null)
    setCheckMode(false)
    setHintedCells(new Set())
    setHintsLeft(MAX_HINTS)
  }, [puzzlePack])

  const setCell = useCallback(
    (value: number) => {
      if (selected === null || given[selected] || solved) return
      playMove()
      setBoard((b) => {
        const next = [...b]
        next[selected] = value
        return next
      })
    },
    [selected, given, solved, playMove],
  )

  const clearCell = useCallback(() => {
    if (selected === null || given[selected] || solved) return
    setBoard((b) => {
      const next = [...b]
      next[selected] = 0
      return next
    })
  }, [selected, given, solved])

  const runCheck = () => setCheckMode(true)

  const useHint = () => {
    if (hintsLeft <= 0 || solved) return
    const i = firstHintIndex(board, puzzlePack.solution, given)
    if (i === null) return
    setBoard((b) => {
      const next = [...b]
      next[i] = puzzlePack.solution[i]
      return next
    })
    setHintedCells((h) => new Set(h).add(i))
    setHintsLeft((n) => n - 1)
    setSelected(i)
    playHint()
  }

  useEffect(() => {
    if (solved && !wasSolvedRef.current) {
      playWin()
    }
    wasSolvedRef.current = solved
  }, [solved, playWin])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected === null || given[selected] || solved) return
      if (e.key >= '1' && e.key <= '9') {
        setCell(parseInt(e.key, 10))
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        clearCell()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, given, solved, setCell, clearCell])

  return (
    <div className="play-card play-card--sudoku sudoku-layout">
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Difficulty">
          <button
            type="button"
            aria-pressed={difficulty === 'easy'}
            onClick={() => {
              setDifficulty('easy')
              loadPuzzle('easy')
            }}
          >
            Easy
          </button>
          <button
            type="button"
            aria-pressed={difficulty === 'medium'}
            onClick={() => {
              setDifficulty('medium')
              loadPuzzle('medium')
            }}
          >
            Medium
          </button>
        </div>
        <span className="sudoku-meta">Hints: {hintsLeft}</span>
        <div className="toolbar__spacer" />
        <button type="button" className="btn btn--sm" onClick={runCheck}>
          Check
        </button>
        <button type="button" className="btn btn--sm" onClick={useHint} disabled={hintsLeft === 0 || solved}>
          Hint
        </button>
        <button type="button" className="btn btn--sm" onClick={() => loadPuzzle(difficulty)}>
          New puzzle
        </button>
        <button type="button" className="btn btn--sm" onClick={resetBoard}>
          Reset
        </button>
      </div>

      <p className={`game-status ${solved ? 'game-status--success' : 'game-status--muted'}`}>
        {solved ? 'Completed — well done!' : 'Select a cell, then type 1–9 or use the pad below'}
      </p>

      <div className="sudoku-board neon-frame" role="grid" aria-label="Sudoku board">
        {board.map((value, i) => {
          const row = Math.floor(i / 9)
          const col = i % 9
          const isConflict = conflicts.has(i)
          const isWrong = wrong.has(i)
          return (
            <button
              key={`${puzzlePack.id}-${i}`}
              type="button"
              className={`sudoku-cell ${given[i] ? 'sudoku-cell--given' : ''} ${selected === i ? 'sudoku-cell--selected' : ''} ${isConflict ? 'sudoku-cell--conflict' : ''} ${!isConflict && isWrong ? 'sudoku-cell--wrong' : ''} ${hintedCells.has(i) ? 'sudoku-cell--hinted' : ''}`}
              onClick={() => setSelected(i)}
              aria-label={`Row ${row + 1} column ${col + 1}${value ? ` value ${value}` : ' empty'}`}
            >
              {value || ''}
            </button>
          )
        })}
      </div>

      <div className="sudoku-numpad" aria-label="Number pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} type="button" onClick={() => setCell(n)} disabled={solved}>
            {n}
          </button>
        ))}
        <button type="button" onClick={clearCell} disabled={solved}>
          Clear
        </button>
      </div>
    </div>
  )
}