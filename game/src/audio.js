// Synthesized WebAudio: water, cast, bite, reel clicks and catch jingles.
// No audio files, no network — every sound is built from oscillators/noise.
export class LakeAudio {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
  }
  tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, vol = 0.2, freq = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, (dur * this.ctx.sampleRate) | 0);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(this.master); src.start(t);
  }
  startPad() {
    // Slow dusk pad: two detuned triangles through a lowpass, very quiet.
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain(); g.gain.value = 0.035;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 620;
    [196, 246.9, 293.7].forEach((fr, i) => {
      const o = this.ctx.createOscillator(); o.type = "triangle";
      o.frequency.value = fr; o.detune.value = i * 4 - 4;
      o.connect(f); o.start(t);
    });
    f.connect(g).connect(this.master);
  }
  cast() { this.noise(0.35, 0.16, 1600); this.tone(520, 0.3, "sine", 0.05, 980); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 0.32 : 0.18, 700); this.tone(240, 0.25, "sine", 0.08, 90); }
  nibble() { this.tone(880, 0.09, "sine", 0.07, 660); }
  bite() { this.tone(1320, 0.16, "square", 0.06); this.tone(1760, 0.22, "sine", 0.12, null, 0.07); this.splash(); }
  reelClick() { this.noise(0.04, 0.05, 2600); }
  strain() { this.tone(140, 0.18, "sawtooth", 0.05, 110); }
  snap() { this.noise(0.12, 0.25, 3200); this.tone(900, 0.3, "sawtooth", 0.08, 160); }
  escape() { this.splash(true); this.tone(392, 0.4, "sine", 0.1, 196); }
  catchJingle(rarity = 0) {
    const base = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    base.forEach((fr, i) => this.tone(fr, 0.34, "triangle", 0.16, null, i * 0.09));
    if (rarity >= 2) [1568, 2093].forEach((fr, i) => this.tone(fr, 0.5, "sine", 0.12, null, 0.45 + i * 0.12));
  }
  ui() { this.tone(740, 0.08, "triangle", 0.08); }
}
