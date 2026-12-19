import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { attachMusicBus, setMusicMuted, startMusic, stopMusic } from './music'
import * as sfx from './sfx'

const LS_MUSIC = 'arcade-music-on'
const LS_SFX = 'arcade-sfx-on'

type AudioApi = {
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

const AudioCtx = createContext<AudioApi | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null)
  const sfxBusRef = useRef<GainNode | null>(null)
  const unlockedRef = useRef(false)

  const [musicOn, setMusicOn] = useState(() => {
    try {
      return localStorage.getItem(LS_MUSIC) !== 'false'
    } catch {
      return true
    }
  })
  const [sfxOn, setSfxOn] = useState(() => {
    try {
      return localStorage.getItem(LS_SFX) !== 'false'
    } catch {
      return true
    }
  })

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
      attachMusicBus(ctxRef.current)
      sfxBusRef.current = ctxRef.current.createGain()
      sfxBusRef.current.gain.value = 0.35
      sfxBusRef.current.connect(ctxRef.current.destination)
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume()
    }
    return ctxRef.current
  }, [])

  const unlockAudio = useCallback(() => {
    if (unlockedRef.current) return
    unlockedRef.current = true
    const ctx = ensureContext()
    if (musicOn) {
      startMusic(ctx)
    }
  }, [ensureContext, musicOn])

  useEffect(() => {
    const once = () => unlockAudio()
    window.addEventListener('pointerdown', once, { once: true })
    return () => window.removeEventListener('pointerdown', once)
  }, [unlockAudio])

  const playSfx = useCallback(
    (fn: (ctx: AudioContext, bus: GainNode) => void) => {
      if (!sfxOn) return
      const ctx = ensureContext()
      const bus = sfxBusRef.current
      if (!bus) return
      fn(ctx, bus)
    },
    [ensureContext, sfxOn],
  )

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      const next = !on
      try {
        localStorage.setItem(LS_MUSIC, String(next))
      } catch {
        /* ignore */
      }
      const ctx = ensureContext()
      unlockedRef.current = true
      if (next) {
        setMusicMuted(false)
        startMusic(ctx)
      } else {
        setMusicMuted(true)
        stopMusic()
      }
      return next
    })
  }, [ensureContext])

  const toggleSfx = useCallback(() => {
    setSfxOn((on) => {
      const next = !on
      try {
        localStorage.setItem(LS_SFX, String(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const value = useMemo<AudioApi>(
    () => ({
      musicOn,
      sfxOn,
      toggleMusic,
      toggleSfx,
      unlockAudio,
      playSelect: () => playSfx(sfx.playSelect),
      playMove: () => playSfx(sfx.playMove),
      playEat: () => playSfx(sfx.playEat),
      playGameOver: () => playSfx(sfx.playGameOver),
      playWin: () => playSfx(sfx.playWin),
      playHint: () => playSfx(sfx.playHint),
      playPlaceX: () => playSfx(sfx.playPlaceX),
      playPlaceO: () => playSfx(sfx.playPlaceO),
    }),
    [musicOn, sfxOn, toggleMusic, toggleSfx, unlockAudio, playSfx],
  )

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>
}

export function useAudio() {
  const v = useContext(AudioCtx)
  if (!v) throw new Error('useAudio must be used within AudioProvider')
  return v
}