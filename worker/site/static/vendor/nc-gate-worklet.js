// 2.67 بوابة صوت متكيّفة لنيوترشن كوفي: بتتعلّم مستوى الدوشة لوحدها وبتقفل الصوت بنعومة في السكوت (فيشيل الوش اللي بيبان بين الكلام)
class NcGate extends AudioWorkletProcessor {
  constructor() { super(); this.floor = -70; this.g = 0; this.hold = 0; this.open = false; this.holdMax = Math.round(0.35 * sampleRate / 128); this.atk = 1 - Math.exp(-1 / (0.004 * sampleRate)); this.rel = 1 - Math.exp(-1 / (0.12 * sampleRate)); this.min = 0.03; }
  process(ins, outs) {
    const i = ins[0], o = outs[0]; if (!i || !i.length || !i[0]) return true; const x = i[0], n = x.length; let s = 0;
    for (let k = 0; k < n; k++) s += x[k] * x[k];
    const lvl = 10 * Math.log10(s / n + 1e-12);
    if (lvl < this.floor) this.floor += (lvl - this.floor) * 0.2; else this.floor += 0.004;   // الأرضية بتنزل بسرعة وبتطلع ببطء (~١.٥ ديسيبل/ثانية)
    if (this.floor < -90) this.floor = -90;
    if (lvl > Math.max(this.floor + 9, -62)) { this.open = true; this.hold = this.holdMax; }
    else if (lvl < Math.max(this.floor + 5, -66)) { if (this.hold > 0) this.hold--; else this.open = false; }
    const tg = this.open ? 1 : this.min, c = tg > this.g ? this.atk : this.rel;
    for (let ch = 0; ch < o.length; ch++) { const src = i[Math.min(ch, i.length - 1)], dst = o[ch]; let g = this.g; for (let k = 0; k < n; k++) { g += (tg - g) * c; dst[k] = src[k] * g; } if (ch === o.length - 1) this.g = g; }
    return true;
  }
}
registerProcessor('nc-gate', NcGate);
