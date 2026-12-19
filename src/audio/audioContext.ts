import { createContext } from 'react'

export type AudioApi = {
  musicOn: boolean
  sfxOn: boolean
  toggleMusic: () => void
  toggleSfx: () => void
  unlockAudio: () => void
  playSelect: () => void
  playMove: () => void
  playEat: () => void
  playGameOver: () => void
  playWin: () => void
  playHint: () => void
  playPlaceX: () => void
  playPlaceO: () => void
}

export const AudioCtx = createContext<AudioApi | null>(null)