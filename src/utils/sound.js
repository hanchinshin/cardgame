const AudioContext = window.AudioContext || window.webkitAudioContext
let ctx = null
let muted = localStorage.getItem('poker-muted') === 'true'

function getCtx() {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function playTone(freq, duration, type = 'sine', volume = 0.15) {
  if (muted) return
  try {
    const c = getCtx()
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, c.currentTime)
    gain.gain.setValueAtTime(volume, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration)
    osc.connect(gain)
    gain.connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + duration)
  } catch (e) {}
}

function playNoise(duration, volume = 0.08) {
  if (muted) return
  try {
    const c = getCtx()
    const bufferSize = c.sampleRate * duration
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.max(0, 1 - i / bufferSize)
    }
    const source = c.createBufferSource()
    source.buffer = buffer
    const gain = c.createGain()
    const filter = c.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 2000
    gain.gain.setValueAtTime(volume, c.currentTime)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(c.destination)
    source.start()
  } catch (e) {}
}

export const Sound = {
  isMuted() { return muted },

  toggleMute() {
    muted = !muted
    localStorage.setItem('poker-muted', muted)
    return muted
  },

  deal() {
    playNoise(0.06, 0.1)
  },

  flip() {
    playTone(800, 0.08, 'sine', 0.08)
    setTimeout(() => playNoise(0.04, 0.06), 30)
  },

  check() {
    playTone(600, 0.1, 'sine', 0.1)
  },

  call() {
    playTone(500, 0.08, 'sine', 0.1)
    setTimeout(() => playTone(650, 0.08, 'sine', 0.08), 60)
  },

  raise() {
    playTone(400, 0.06, 'triangle', 0.12)
    setTimeout(() => playTone(600, 0.06, 'triangle', 0.1), 50)
    setTimeout(() => playTone(800, 0.1, 'triangle', 0.08), 100)
  },

  fold() {
    playTone(300, 0.15, 'sine', 0.06)
  },

  chips() {
    playTone(2000, 0.04, 'square', 0.04)
    setTimeout(() => playTone(2400, 0.03, 'square', 0.03), 30)
    setTimeout(() => playTone(1800, 0.03, 'square', 0.03), 60)
  },

  win() {
    playTone(523, 0.15, 'sine', 0.12)
    setTimeout(() => playTone(659, 0.15, 'sine', 0.1), 120)
    setTimeout(() => playTone(784, 0.2, 'sine', 0.12), 240)
    setTimeout(() => playTone(1047, 0.3, 'sine', 0.1), 380)
  },

  lose() {
    playTone(400, 0.2, 'sine', 0.1)
    setTimeout(() => playTone(350, 0.2, 'sine', 0.08), 200)
    setTimeout(() => playTone(300, 0.3, 'sine', 0.06), 400)
  },

  button() {
    playTone(1000, 0.05, 'sine', 0.06)
  },

  rebuy() {
    playTone(440, 0.1, 'triangle', 0.1)
    setTimeout(() => playTone(554, 0.1, 'triangle', 0.08), 100)
    setTimeout(() => playTone(659, 0.1, 'triangle', 0.08), 200)
    setTimeout(() => playTone(880, 0.15, 'triangle', 0.1), 300)
  },

  newHand() {
    playNoise(0.03, 0.05)
    setTimeout(() => playTone(700, 0.06, 'sine', 0.05), 50)
  }
}
