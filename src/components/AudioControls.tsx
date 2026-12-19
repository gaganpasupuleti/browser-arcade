import { useAudio } from '../audio/AudioProvider'

export function AudioControls() {
  const { musicOn, sfxOn, toggleMusic, toggleSfx, unlockAudio } = useAudio()

  return (
    <div className="audio-controls">
      <button
        type="button"
        className={`btn btn--ghost btn--sm audio-btn ${musicOn ? 'audio-btn--on' : ''}`}
        aria-pressed={musicOn}
        title={musicOn ? 'Mute music' : 'Play music'}
        onClick={() => {
          unlockAudio()
          toggleMusic()
        }}
      >
        <span aria-hidden>{musicOn ? '🎵' : '🔇'}</span>
        <span className="audio-btn__label">Music</span>
      </button>
      <button
        type="button"
        className={`btn btn--ghost btn--sm audio-btn ${sfxOn ? 'audio-btn--on' : ''}`}
        aria-pressed={sfxOn}
        title={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
        onClick={() => {
          unlockAudio()
          toggleSfx()
        }}
      >
        <span aria-hidden>{sfxOn ? '🔔' : '🔕'}</span>
        <span className="audio-btn__label">FX</span>
      </button>
    </div>
  )
}