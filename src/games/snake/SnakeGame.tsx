import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudio } from '../../audio/AudioProvider'
import {
  createInitialState,
  GRID_SIZE,
  loadHighScore,
  saveHighScore,
  setDirection,
  tick,
  togglePause,
  type Direction,
  type SnakeState,
} from './snakeLogic'
import { drawSnakeFrame, getSnakePalette } from './snakeRender'
import './snake.css'

export function SnakeGame() {
  const { playEat, playGameOver } = useAudio()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<SnakeState>(() => createInitialState())
  const [highScore, setHighScore] = useState(() => loadHighScore())
  const stateRef = useRef(state)
  const prevScoreRef = useRef(0)
  const prevGameOverRef = useRef(false)
  const rafRef = useRef(0)
  stateRef.current = state

  const paint = useCallback((timeMs: number) => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const w = wrap.clientWidth
    const cell = Math.floor(w / GRID_SIZE) || 20
    const px = cell * GRID_SIZE
    if (canvas.width !== px) {
      canvas.width = px
      canvas.height = px
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    drawSnakeFrame(ctx, stateRef.current, cell, getSnakePalette(dark), timeMs)
  }, [])

  const restart = useCallback(() => {
    prevScoreRef.current = 0
    prevGameOverRef.current = false
    setState(() => ({ ...createInitialState(), paused: false }))
  }, [])

  const pause = useCallback(() => {
    setState((s) => togglePause(s))
  }, [])

  const go = useCallback((dir: Direction) => {
    setState((s) => setDirection(s, dir))
  }, [])

  useEffect(() => {
    if (state.score > prevScoreRef.current) {
      playEat()
    }
    prevScoreRef.current = state.score
  }, [state.score, playEat])

  useEffect(() => {
    if (state.gameOver && !prevGameOverRef.current) {
      playGameOver()
    }
    prevGameOverRef.current = state.gameOver
  }, [state.gameOver, playGameOver])

  useEffect(() => {
    if (state.score > highScore) {
      setHighScore(state.score)
      saveHighScore(state.score)
    }
  }, [state.score, highScore])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        W: 'up',
        s: 'down',
        S: 'down',
        a: 'left',
        A: 'left',
        d: 'right',
        D: 'right',
      }
      if (e.key in map) {
        e.preventDefault()
        go(map[e.key])
      }
      if (e.key === ' ') {
        e.preventDefault()
        pause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, pause])

  useEffect(() => {
    if (state.gameOver || state.paused) return
    const id = window.setInterval(() => {
      setState((s) => tick(s))
    }, state.tickMs)
    return () => clearInterval(id)
  }, [state.paused, state.gameOver, state.tickMs])

  useEffect(() => {
    const loop = (t: number) => {
      paint(t)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [paint, state])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const ro = new ResizeObserver(() => paint(performance.now()))
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [paint])

  return (
    <div className="play-card play-card--snake snake-wrap">
      <div className="toolbar">
        <span className="toolbar__stat badge-stat">
          Score: <strong>{state.score}</strong>
        </span>
        <span className="toolbar__stat badge-stat">
          Best: <strong>{highScore}</strong>
        </span>
        <div className="toolbar__spacer" />
        {state.gameOver ? (
          <button type="button" className="btn btn--primary" onClick={restart}>
            Play again
          </button>
        ) : (
          <>
            <button type="button" className="btn" onClick={pause}>
              {state.paused ? 'Resume' : 'Pause'}
            </button>
            <button type="button" className="btn" onClick={restart}>
              Restart
            </button>
          </>
        )}
      </div>

      <p className="snake-overlay">
        {state.gameOver ? (
          <strong>Game over</strong>
        ) : state.paused ? (
          <>
            <strong>Paused</strong> — press Space or Resume
          </>
        ) : (
          'Arrow keys or WASD to move'
        )}
      </p>

      <div className="snake-canvas-wrap neon-frame" ref={wrapRef}>
        <canvas ref={canvasRef} aria-label="Snake game board" role="img" />
      </div>

      <div className="snake-dpad" aria-label="Direction pad">
        <span className="empty" />
        <button type="button" className="dpad-btn" onClick={() => go('up')} aria-label="Up">
          ↑
        </button>
        <span className="empty" />
        <button type="button" className="dpad-btn" onClick={() => go('left')} aria-label="Left">
          ←
        </button>
        <span className="empty" />
        <button type="button" className="dpad-btn" onClick={() => go('right')} aria-label="Right">
          →
        </button>
        <span className="empty" />
        <button type="button" className="dpad-btn" onClick={() => go('down')} aria-label="Down">
          ↓
        </button>
        <span className="empty" />
      </div>
    </div>
  )
}