let arpeggioTimer: ReturnType<typeof setInterval> | null = null
let musicGain: GainNode | null = null
let padNodes: OscillatorNode[] = []

const SCALE = [261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63]

export function attachMusicBus(ctx: AudioContext): GainNode {
  if (!musicGain) {
    musicGain = ctx.createGain()
    musicGain.gain.value = 0.14
    musicGain.connect(ctx.destination)
  }
  return musicGain
}

function startPad(ctx: AudioContext, bus: GainNode) {
  stopPad()
  const freqs = [130.81, 164.81, 196.0, 261.63]
  padNodes = freqs.map((f) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = f
    g.gain.value = 0.012
    osc.connect(g).connect(bus)
    osc.start()
    return osc
  })
}

function stopPad() {
  padNodes.forEach((o) => {
    try {
      o.stop()
    } catch {
      /* already stopped */
    }
  })
  padNodes = []
}

export function startMusic(ctx: AudioContext) {
  const bus = attachMusicBus(ctx)
  if (arpeggioTimer) return

  startPad(ctx, bus)
  let step = 0
  arpeggioTimer = setInterval(() => {
    const freq = SCALE[step % SCALE.length]!
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.055, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
    osc.connect(g).connect(bus)
    osc.start(t)
    osc.stop(t + 0.45)
    step++
  }, 360)
}

export function stopMusic() {
  if (arpeggioTimer) {
    clearInterval(arpeggioTimer)
    arpeggioTimer = null
  }
  stopPad()
}

export function setMusicMuted(muted: boolean) {
  if (musicGain) {
    musicGain.gain.value = muted ? 0 : 0.14
  }
  if (muted) {
    if (arpeggioTimer) {
      clearInterval(arpeggioTimer)
      arpeggioTimer = null
    }
    stopPad()
  }
}