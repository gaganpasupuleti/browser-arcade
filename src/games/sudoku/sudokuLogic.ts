export const SIZE = 9

export function index(row: number, col: number): number {
  return row * SIZE + col
}

export function cloneBoard(board: number[]): number[] {
  return [...board]
}

export function isGivenMask(initial: number[]): boolean[] {
  return initial.map((v) => v !== 0)
}

/** Row/col/box duplicate conflicts among non-zero cells (not comparing to solution). */
export function findConflictIndices(board: number[]): Set<number> {
  const conflicts = new Set<number>()

  for (let r = 0; r < SIZE; r++) {
    const seen = new Map<number, number[]>()
    for (let c = 0; c < SIZE; c++) {
      const v = board[index(r, c)]
      if (!v) continue
      if (!seen.has(v)) seen.set(v, [])
      seen.get(v)!.push(index(r, c))
    }
    for (const indices of seen.values()) {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i))
    }
  }

  for (let c = 0; c < SIZE; c++) {
    const seen = new Map<number, number[]>()
    for (let r = 0; r < SIZE; r++) {
      const v = board[index(r, c)]
      if (!v) continue
      if (!seen.has(v)) seen.set(v, [])
      seen.get(v)!.push(index(r, c))
    }
    for (const indices of seen.values()) {
      if (indices.length > 1) indices.forEach((i) => conflicts.add(i))
    }
  }

  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const seen = new Map<number, number[]>()
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const row = br * 3 + r
          const col = bc * 3 + c
          const v = board[index(row, col)]
          if (!v) continue
          if (!seen.has(v)) seen.set(v, [])
          seen.get(v)!.push(index(row, col))
        }
      }
      for (const indices of seen.values()) {
        if (indices.length > 1) indices.forEach((i) => conflicts.add(i))
      }
    }
  }

  return conflicts
}

export function findWrongIndices(board: number[], solution: number[]): Set<number> {
  const wrong = new Set<number>()
  for (let i = 0; i < 81; i++) {
    const v = board[i]
    if (v !== 0 && v !== solution[i]) wrong.add(i)
  }
  return wrong
}

export function isComplete(board: number[], solution: number[]): boolean {
  return board.every((v, i) => v === solution[i])
}

export function firstHintIndex(
  board: number[],
  solution: number[],
  given: boolean[],
): number | null {
  const candidates: number[] = []
  for (let i = 0; i < 81; i++) {
    if (given[i]) continue
    if (board[i] === solution[i]) continue
    candidates.push(i)
  }
  if (candidates.length === 0) return null
  return candidates[Math.floor(Math.random() * candidates.length)]!
}