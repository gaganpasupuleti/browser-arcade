export type Point = { x: number; y: number }
export type Direction = 'up' | 'down' | 'left' | 'right'

export const GRID_SIZE = 20

export type SnakeState = {
  snake: Point[]
  direction: Direction
  nextDirection: Direction
  food: Point
  score: number
  gameOver: boolean
  paused: boolean
  tickMs: number
}

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
}

export function randomFood(snake: Point[], size = GRID_SIZE): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`))
  let p: Point
  do {
    p = { x: Math.floor(Math.random() * size), y: Math.floor(Math.random() * size) }
  } while (occupied.has(`${p.x},${p.y}`))
  return p
}

export function createInitialState(): SnakeState {
  const mid = Math.floor(GRID_SIZE / 2)
  const snake: Point[] = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ]
  return {
    snake,
    direction: 'right',
    nextDirection: 'right',
    food: randomFood(snake),
    score: 0,
    gameOver: false,
    paused: true,
    tickMs: 140,
  }
}

export function setDirection(state: SnakeState, dir: Direction): SnakeState {
  if (state.gameOver) return state
  if (OPPOSITE[state.direction] === dir) return state
  return { ...state, nextDirection: dir, paused: false }
}

export function togglePause(state: SnakeState): SnakeState {
  if (state.gameOver) return state
  return { ...state, paused: !state.paused }
}

export function tick(state: SnakeState): SnakeState {
  if (state.paused || state.gameOver) return state

  const direction = state.nextDirection
  const head = state.snake[0]
  const delta: Record<Direction, Point> = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  }
  const newHead = {
    x: head.x + delta[direction].x,
    y: head.y + delta[direction].y,
  }

  if (
    newHead.x < 0 ||
    newHead.x >= GRID_SIZE ||
    newHead.y < 0 ||
    newHead.y >= GRID_SIZE
  ) {
    return { ...state, direction, gameOver: true }
  }

  const bodyWithoutTail = state.snake.slice(0, -1)
  const willEat = newHead.x === state.food.x && newHead.y === state.food.y
  const hitBody = (willEat ? state.snake : bodyWithoutTail).some(
    (s) => s.x === newHead.x && s.y === newHead.y,
  )
  if (hitBody) {
    return { ...state, direction, gameOver: true }
  }

  let snake = [newHead, ...state.snake]
  let score = state.score
  let food = state.food
  let tickMs = state.tickMs

  if (willEat) {
    score += 1
    food = randomFood(snake)
    if (score % 5 === 0 && tickMs > 70) {
      tickMs -= 8
    }
  } else {
    snake = snake.slice(0, -1)
  }

  return { ...state, snake, direction, food, score, tickMs }
}

export const HIGH_SCORE_KEY = 'arcade-snake-high-score'

export function loadHighScore(): number {
  try {
    const v = localStorage.getItem(HIGH_SCORE_KEY)
    return v ? parseInt(v, 10) : 0
  } catch {
    return 0
  }
}

export function saveHighScore(score: number) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score))
  } catch {
    /* ignore */
  }
}