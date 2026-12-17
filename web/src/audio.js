// Sound effects and music synthesised with the Web Audio API: no audio files to download,
// original compositions only. Music is a slow noir jazz loop (walking bass, pad, brushed hats).
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class AudioEngine {
  constructor(settings) {
    this.settings = settings; // { music: 0..1, sfx: 0..1, muted: bool }
    this.ctx = null;
    this.musicTimer = null;
    this.nextBeat = 0;
    this.beat = 0;
  }

  // Must be called from a user gesture (autoplay policy).
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain();
    this.sfxBus = this.ctx.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    // Gentle room reverb for the music bus.
    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this.impulse(2.2);
    const wet = this.ctx.createGain();
    wet.gain.value = 0.25;
    this.musicBus.connect(this.reverb);
    this.reverb.connect(wet);
    wet.connect(this.master);
    this.noise = this.noiseBuffer();
    this.apply();
    this.startMusic();
  }

  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.muted ? 0 : 1, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.settings.music * 0.5, t, 0.1);
    this.sfxBus.gain.setTargetAtTime(this.settings.sfx, t, 0.05);
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  impulse(sec) {
    const len = this.ctx.sampleRate * sec, buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  noiseBuffer() {
    const len = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  tone(freq, start, dur, { type = 'sine', gain = 0.2, bus = this.sfxBus, attack = 0.005, glide = 0, filter = 0 } = {}) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    let node = o;
    if (filter) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filter;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(bus);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  hiss(start, dur, { gain = 0.08, freq = 6000, bus = this.sfxBus, q = 0.8 } = {}) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    s.connect(f);
    f.connect(g);
    g.connect(bus);
    s.start(start, Math.random() * 0.5);
    s.stop(start + dur + 0.05);
  }

  play(name) {
    if (!this.ctx || this.settings.muted || this.settings.sfx <= 0) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'click': this.tone(1800, t, 0.05, { type: 'triangle', gain: 0.08 }); break;
      case 'tab': this.tone(900, t, 0.08, { type: 'sine', gain: 0.1, glide: 1.4 }); break;
      case 'buy':
        [0, 4, 7, 12].forEach((n, i) => this.tone(NOTE(72 + n), t + i * 0.06, 0.5, { type: 'triangle', gain: 0.12 }));
        this.hiss(t, 0.25, { gain: 0.05, freq: 8000 });
        break;
      case 'upgrade':
        this.tone(NOTE(60), t, 0.5, { type: 'sawtooth', gain: 0.06, glide: 2, filter: 2400 });
        [7, 12, 16, 19].forEach((n, i) => this.tone(NOTE(72 + n), t + 0.12 + i * 0.05, 0.6, { type: 'sine', gain: 0.1 }));
        break;
      case 'cash':
        this.hiss(t, 0.08, { gain: 0.12, freq: 3000 });
        this.tone(NOTE(88), t + 0.05, 0.6, { type: 'sine', gain: 0.12 });
        this.tone(NOTE(95), t + 0.05, 0.6, { type: 'sine', gain: 0.06 });
        break;
      case 'vehicle':
        this.tone(55, t, 0.9, { type: 'sawtooth', gain: 0.1, glide: 2.2, filter: 600 });
        this.hiss(t, 0.8, { gain: 0.05, freq: 400 });
        break;
      case 'event':
        [0, 3, 7].forEach((n) => this.tone(NOTE(57 + n), t, 1.2, { type: 'sawtooth', gain: 0.05, filter: 1200 }));
        this.tone(NOTE(45), t, 1.2, { type: 'sine', gain: 0.15 });
        break;
      case 'error': this.tone(140, t, 0.18, { type: 'square', gain: 0.06, filter: 900 }); break;
      case 'victory':
        [[60, 0], [64, 0.15], [67, 0.3], [72, 0.45], [76, 0.6], [79, 0.75], [84, 0.9]].forEach(([n, d]) => this.tone(NOTE(n), t + d, 1.4, { type: 'triangle', gain: 0.12 }));
        break;
      case 'whoosh': this.hiss(t, 0.5, { gain: 0.08, freq: 1200, q: 0.4 }); break;
      default: break;
    }
  }

  // --- Music: 16-beat loop at 76 bpm, scheduled with lookahead ---------------
  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    this.nextBeat = this.ctx.currentTime + 0.1;
    this.musicTimer = setInterval(() => this.schedule(), 100);
  }

  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const spb = 60 / 76;
    const chords = [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [45, 48, 52, 55]]; // Dm9-ish, G7, Cmaj7, Am7
    const bass = [38, 41, 45, 43, 43, 47, 50, 49, 36, 40, 43, 47, 33, 36, 40, 44];
    while (this.nextBeat < this.ctx.currentTime + 0.4) {
      const b = this.beat % 16, t = this.nextBeat, bus = this.musicBus;
      if (this.settings.music > 0 && !this.settings.muted) {
        this.tone(NOTE(bass[b]), t, spb * 0.9, { type: 'triangle', gain: 0.22, bus, filter: 500 });
        if (b % 4 === 0) chords[b / 4].forEach((n) => this.tone(NOTE(n + 12), t, spb * 3.8, { type: 'sine', gain: 0.035, bus, attack: 0.4 }));
        this.hiss(t, 0.12, { gain: 0.025, freq: 7000, bus });
        this.hiss(t + spb * 0.66, 0.08, { gain: 0.015, freq: 7000, bus });
        if (b % 8 === 6) this.tone(NOTE([74, 77, 72, 69][(this.beat / 16 | 0) % 4]), t + spb * 0.5, spb * 1.5, { type: 'sine', gain: 0.04, bus, attack: 0.05 });
      }
      this.nextBeat += spb;
      this.beat++;
    }
  }
}
