// Sound: every effect is synthesized with WebAudio. No audio files, no
// network. A soft wave loop runs under the harbor; each puzzle step has
// its own small voice so actions answer at once.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.ambient = null;
  }

  ensure() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      this.context = new AudioCtor();
    }
    if (this.context.state === 'suspended') this.context.resume();
    return this.context;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ambient) this.ambient.gain.gain.value = this.muted ? 0 : 0.05;
    return this.muted;
  }

  tone(freq, seconds, type = 'sine', gainValue = 0.12, delay = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  noise(seconds, gainValue = 0.08, delay = 0, filterFreq = 800) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  }

  startAmbient() {
    const ctx = this.ensure();
    if (!ctx || this.ambient) return;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain).connect(filter.frequency);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    lfo.start();
    this.ambient = { source, gain };
  }

  play(event) {
    if (this.muted) return;
    switch (event) {
      case 'step': this.noise(0.08, 0.05, 0, 500); break;
      case 'talk': this.tone(320, 0.09, 'triangle', 0.07); this.tone(390, 0.08, 'triangle', 0.05, 0.09); break;
      case 'pickup': this.tone(660, 0.12, 'sine', 0.1); this.tone(880, 0.16, 'sine', 0.09, 0.09); break;
      case 'deny': this.tone(180, 0.16, 'square', 0.05, 0, 140); break;
      case 'pour': this.noise(0.5, 0.09, 0, 900); this.tone(240, 0.4, 'sine', 0.04, 0, 180); break;
      case 'unlock': this.tone(520, 0.08, 'square', 0.06); this.tone(780, 0.14, 'square', 0.05, 0.1); break;
      case 'gull': this.tone(1200, 0.18, 'sawtooth', 0.05, 0, 700); this.tone(1100, 0.14, 'sawtooth', 0.04, 0.2, 650); break;
      case 'paper': this.noise(0.18, 0.06, 0, 2400); break;
      case 'fire': this.noise(0.6, 0.1, 0, 700); this.tone(140, 0.5, 'triangle', 0.05, 0, 110); break;
      case 'polish': this.noise(0.4, 0.05, 0, 3200); this.tone(990, 0.2, 'sine', 0.06, 0.25); break;
      case 'crank': this.tone(220, 0.07, 'square', 0.07); this.tone(260, 0.07, 'square', 0.06, 0.12); this.tone(300, 0.09, 'square', 0.06, 0.24); break;
      case 'wave': this.noise(0.7, 0.06, 0, 600); break;
      case 'chime': this.tone(784, 0.3, 'sine', 0.09); this.tone(1046, 0.4, 'sine', 0.07, 0.12); break;
      case 'lamp':
        this.tone(392, 0.8, 'sine', 0.1);
        this.tone(523, 0.9, 'sine', 0.09, 0.15);
        this.tone(659, 1.1, 'sine', 0.09, 0.3);
        this.tone(784, 1.4, 'sine', 0.08, 0.45);
        break;
      default: this.tone(440, 0.08, 'sine', 0.05); break;
    }
  }
}
