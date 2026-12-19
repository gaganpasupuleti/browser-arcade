import { useContext } from 'react'
import { AudioCtx } from './audioContext'

export function useAudio() {
  const v = useContext(AudioCtx)
  if (!v) throw new Error('useAudio must be used within AudioProvider')
  return v
}