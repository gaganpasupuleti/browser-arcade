import type { SnakeState } from './snakeLogic'
import { GRID_SIZE } from './snakeLogic'

export type SnakePalette = {
  bgTop: string
  bgBottom: string
  grid: string
  gridDot: string
  snake: string
  snakeTail: string
  head: string
  food: string
  foodGlow: string
  frame: string
}

export function getSnakePalette(dark: boolean): SnakePalette {
  if (dark) {
    return {
      bgTop: '#0c1020',
      bgBottom: '#141a32',
      grid: 'rgba(129, 140, 248, 0.06)',
      gridDot: 'rgba(165, 180, 252, 0.15)',
      snake: '#6366f1',
      snakeTail: '#4338ca',
      head: '#c7d2fe',
      food: '#f472b6',
      foodGlow: 'rgba(244, 114, 182, 0.55)',
      frame: '#818cf8',
    }
  }
  return {
    bgTop: '#e8ecff',
    bgBottom: '#f0f4fa',
    grid: 'rgba(79, 70, 229, 0.07)',
    gridDot: 'rgba(79, 70, 229, 0.12)',
    snake: '#4f46e5',
    snakeTail: '#312e81',
    head: '#818cf8',
    food: '#ec4899',
    foodGlow: 'rgba(236, 72, 153, 0.45)',
    frame: '#4f46e5',
  }
}

export function drawSnakeFrame(
  ctx: CanvasRenderingContext2D,
  state: SnakeState,
  cell: number,
  palette: SnakePalette,
  timeMs: number,
) {
  const size = GRID_SIZE * cell
  const bg = ctx.createLinearGradient(0, 0, 0, size)
  bg.addColorStop(0, palette.bgTop)
  bg.addColorStop(1, palette.bgBottom)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = palette.grid
  ctx.lineWidth = 1
  for (let i = 0; i <= GRID_SIZE; i++) {
    const p = i * cell + 0.5
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, size)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, p)
    ctx.lineTo(size, p)
    ctx.stroke()
  }

  ctx.fillStyle = palette.gridDot
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if ((x + y) % 2 === 0) {
        ctx.beginPath()
        ctx.arc(x * cell + cell / 2, y * cell + cell / 2, 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  const pulse = 0.85 + Math.sin(timeMs / 220) * 0.15
  const fx = state.food.x * cell + cell / 2
  const fy = state.food.y * cell + cell / 2
  const glowR = (cell * 0.55) * pulse
  const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, glowR)
  glow.addColorStop(0, palette.foodGlow)
  glow.addColorStop(1, 'transparent')
  ctx.fillStyle = glow
  ctx.fillRect(state.food.x * cell, state.food.y * cell, cell, cell)

  const foodGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, cell * 0.45)
  foodGrad.addColorStop(0, '#fff')
  foodGrad.addColorStop(0.35, palette.food)
  foodGrad.addColorStop(1, palette.food)
  ctx.fillStyle = foodGrad
  ctx.beginPath()
  ctx.arc(fx, fy, (cell / 2 - 3) * pulse, 0, Math.PI * 2)
  ctx.fill()

  const len = state.snake.length
  state.snake.forEach((seg, i) => {
    const t = len <= 1 ? 1 : i / (len - 1)
    const inset = 2 + t * 1.5
    const x = seg.x * cell + inset
    const y = seg.y * cell + inset
    const w = cell - inset * 2
    const r = Math.max(3, cell * 0.22)

    if (i === 0) {
      const hg = ctx.createLinearGradient(x, y, x + w, y + w)
      hg.addColorStop(0, palette.head)
      hg.addColorStop(1, palette.snake)
      ctx.fillStyle = hg
      ctx.shadowColor = palette.head
      ctx.shadowBlur = cell * 0.35
    } else {
      const sg = ctx.createLinearGradient(x, y, x, y + w)
      sg.addColorStop(0, palette.snake)
      sg.addColorStop(1, palette.snakeTail)
      ctx.fillStyle = sg
      ctx.shadowBlur = 0
    }

    ctx.beginPath()
    ctx.roundRect(x, y, w, w, r)
    ctx.fill()
    ctx.shadowBlur = 0
  })

  const head = state.snake[0]
  if (head) {
    const hx = head.x * cell + cell / 2
    const hy = head.y * cell + cell / 2
    const eye = Math.max(2, cell * 0.12)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
    const off = cell * 0.18
    const dir = state.direction
    let e1x = hx - off
    let e1y = hy - off
    let e2x = hx + off
    let e2y = hy - off
    if (dir === 'left' || dir === 'right') {
      e1y = hy - off
      e2y = hy + off
      e1x = hx + (dir === 'right' ? off * 0.5 : -off * 0.5)
      e2x = e1x
    } else {
      e1x = hx - off
      e2x = hx + off
      e1y = hy + (dir === 'down' ? off * 0.5 : -off * 0.5)
      e2y = e1y
    }
    ctx.beginPath()
    ctx.arc(e1x, e1y, eye, 0, Math.PI * 2)
    ctx.arc(e2x, e2y, eye, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = palette.frame
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, size - 2, size - 2)
}