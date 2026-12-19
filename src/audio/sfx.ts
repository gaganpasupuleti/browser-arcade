function blip(
  ctx: AudioContext,
  bus: GainNode,
  freq: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
) {
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(g).connect(bus)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export function playSelect(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 520, 0.12, 0.08, 'triangle')
}

export function playMove(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 380, 0.1, 0.07)
}

export function playEat(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 660, 0.08, 0.1, 'square')
  window.setTimeout(() => blip(ctx, bus, 880, 0.1, 0.08, 'square'), 50)
}

export function playGameOver(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 220, 0.25, 0.12)
  window.setTimeout(() => blip(ctx, bus, 165, 0.35, 0.1), 120)
}

export function playWin(ctx: AudioContext, bus: GainNode) {
  ;[523, 659, 784, 1047].forEach((f, i) => {
    window.setTimeout(() => blip(ctx, bus, f, 0.2, 0.09, 'triangle'), i * 90)
  })
}

export function playHint(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 740, 0.15, 0.06)
}

export function playPlaceX(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 440, 0.12, 0.08, 'triangle')
}

export function playPlaceO(ctx: AudioContext, bus: GainNode) {
  blip(ctx, bus, 330, 0.14, 0.08, 'sine')
}