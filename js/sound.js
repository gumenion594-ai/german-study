// Spoken German (the browser's own voices) and small sound effects.
const Sound = {
  on: true, ctx: null,
  voice() {
    if (!('speechSynthesis' in window)) return null;
    const v = speechSynthesis.getVoices().filter(x => /^de([-_]|$)/i.test(x.lang));
    return v.find(x => /google|natural|premium|enhanced/i.test(x.name)) || v[0] || null;
  },
  say(text) {
    const v = this.voice();
    if (!v) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = 0.88;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech here: the text is always on screen too */ }
  },
  auto(text) { if (this.on) this.say(text); },
  hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  play(notes) {
    if (!this.on) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      this.ctx.resume();
      notes.forEach((f, i) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime + i * 0.09;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + 0.18);
      });
    } catch (e) { /* silent */ }
  },
  right() { this.play([523, 659, 784]); }, wrong() { this.play([220, 185]); }, found() { this.play([659, 880]); }, party() { this.play([523, 523, 587, 523, 698, 659]); },
};
if ('speechSynthesis' in window) speechSynthesis.getVoices();
