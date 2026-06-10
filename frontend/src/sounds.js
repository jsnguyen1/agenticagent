let ctx = null
let lastClick = 0

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// Throttled typewriter click — fires at most once per 55ms
export function typewriterClick() {
  const now = Date.now()
  if (now - lastClick < 55) return
  lastClick = now
  try {
    const c = audio()
    const osc  = c.createOscillator()
    const gain = c.createGain()
    osc.connect(gain)
    gain.connect(c.destination)
    osc.type = 'square'
    osc.frequency.setValueAtTime(480 + Math.random() * 280, c.currentTime)
    gain.gain.setValueAtTime(0.03, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04)
    osc.start()
    osc.stop(c.currentTime + 0.04)
  } catch (_) {}
}

// Three-note ascending/descending chime when score updates
export function scoreChime(direction = 'up') {
  try {
    const c     = audio()
    const freqs = direction === 'up' ? [523, 659, 784] : [784, 659, 523]
    freqs.forEach((freq, i) => {
      const osc  = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = c.currentTime + i * 0.09
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.16, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32)
      osc.start(t)
      osc.stop(t + 0.35)
    })
  } catch (_) {}
}

// Band-pass filtered noise burst — simulates crowd murmur
export function crowdMurmur() {
  try {
    const c        = audio()
    const duration = 0.9
    const buf      = c.createBuffer(1, c.sampleRate * duration, c.sampleRate)
    const data     = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    const source = c.createBufferSource()
    source.buffer = buf

    const filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 650
    filter.Q.value = 0.35

    const gain = c.createGain()
    gain.gain.setValueAtTime(0, c.currentTime)
    gain.gain.linearRampToValueAtTime(0.11, c.currentTime + 0.07)
    gain.gain.setValueAtTime(0.11, c.currentTime + 0.45)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(c.destination)
    source.start()
    source.stop(c.currentTime + duration)
  } catch (_) {}
}
