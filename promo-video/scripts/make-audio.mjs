// Synthesises the promo's music bed and sound effects, so every sound is original
// and free to use. Run: node scripts/make-audio.mjs  (writes into public/audio)
import fs from "node:fs";
import path from "node:path";

const SR = 48000;
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "public", "audio");
fs.mkdirSync(OUT, { recursive: true });

// ---------- helpers ----------
const TAU = Math.PI * 2;
const buf = (sec) => [new Float32Array(Math.ceil(sec * SR)), new Float32Array(Math.ceil(sec * SR))];
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function writeWav(name, [L, R], gain = 1) {
  const n = L.length;
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const norm = peak > 0 ? Math.min(1, 0.89 / peak) * gain : 1;
  const data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const l = Math.tanh(L[i] * norm * 1.1) / Math.tanh(1.1);
    const r = Math.tanh(R[i] * norm * 1.1) / Math.tanh(1.1);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([h, data]));
  console.log(name, (n / SR).toFixed(2) + "s");
}

// Biquad filter (RBJ cookbook), processed in place on one channel.
function biquad(x, type, freqAt, q = 0.707) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const f = Math.min(SR * 0.45, Math.max(20, typeof freqAt === "function" ? freqAt(i / SR) : freqAt));
    const w = (TAU * f) / SR, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q);
    let b0, b1, b2;
    if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else { b0 = a; b1 = 0; b2 = -a; } // band-pass
    const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

// Small stereo reverb: a few feedback combs + allpasses (Schroeder style).
function reverb([L, R], mix = 0.25, size = 1) {
  const run = (x, offs) => {
    const out = new Float32Array(x.length);
    const combs = [1557, 1617, 1491, 1422].map((d) => Math.round((d + offs) * size));
    for (const d of combs) {
      const line = new Float32Array(d); let idx = 0, lp = 0;
      for (let i = 0; i < x.length; i++) {
        const o = line[idx]; lp = o * 0.7 + lp * 0.3;
        line[idx] = x[i] + lp * 0.8; idx = (idx + 1) % d; out[i] += o * 0.25;
      }
    }
    for (const d of [225, 556, 441].map((v) => Math.round(v * size))) {
      const line = new Float32Array(d); let idx = 0;
      for (let i = 0; i < x.length; i++) {
        const b = line[idx], y = -out[i] * 0.5 + b; line[idx] = out[i] + b * 0.5; idx = (idx + 1) % d; out[i] = y;
      }
    }
    return out;
  };
  const wl = run(L, 0), wr = run(R, 23);
  for (let i = 0; i < L.length; i++) { L[i] = L[i] * (1 - mix) + wl[i] * mix; R[i] = R[i] * (1 - mix) + wr[i] * mix; }
}

const env = (t, a, d, curve = 4) => (t < 0 ? 0 : t < a ? t / a : Math.exp(-((t - a) / d) * curve / 4));
const add = (B, i, l, r = l) => { if (i >= 0 && i < B[0].length) { B[0][i] += l; B[1][i] += r; } };

// ---------- sound effects ----------
// Soft UI tick for each word that appears.
{ const B = buf(0.12);
  for (let i = 0; i < B[0].length; i++) { const t = i / SR; const v = (Math.sin(TAU * 2400 * t) * 0.6 + rnd() * 0.25) * env(t, 0.001, 0.012); add(B, i, v, v); }
  biquad(B[0], "hp", 900); biquad(B[1], "hp", 900); writeWav("tick.wav", B, 0.8); }

// Bubbly pop for filler words and cards landing.
{ const B = buf(0.25);
  for (let i = 0; i < B[0].length; i++) { const t = i / SR; const f = 300 + 700 * Math.exp(-t * 40); const v = Math.sin(TAU * f * t) * env(t, 0.002, 0.05); add(B, i, v, v); }
  writeWav("pop.wav", B, 0.85); }

// Whoosh: noise through a sweeping band-pass with a stereo pan.
const whoosh = (name, dur, f0, f1) => {
  const B = buf(dur); const n = B[0].length;
  const src = new Float32Array(n); for (let i = 0; i < n; i++) src[i] = rnd();
  const sweep = (t) => f0 * Math.pow(f1 / f0, Math.sin((Math.PI / 2) * Math.min(1, t / dur)));
  const bp = biquad(Float32Array.from(src), "bp", sweep, 1.4);
  for (let i = 0; i < n; i++) {
    const t = i / SR, p = t / dur; const e = Math.sin(Math.PI * Math.pow(p, 0.7)) ** 2;
    const pan = p; add(B, i, bp[i] * e * (1 - pan * 0.6), bp[i] * e * (0.4 + pan * 0.6));
  }
  reverb(B, 0.2); writeWav(name, B);
};
whoosh("whoosh.wav", 0.7, 300, 5000);
whoosh("swish.wav", 0.32, 900, 7000);

// Sub boom + click transient, the brand-reveal hit.
{ const B = buf(2.6);
  for (let i = 0; i < B[0].length; i++) {
    const t = i / SR; const f = 42 + 90 * Math.exp(-t * 18);
    const sub = Math.sin(TAU * f * t) * env(t, 0.004, 0.9, 3);
    const click = rnd() * env(t, 0.0005, 0.01) * 0.5;
    add(B, i, sub + click, sub + click);
  }
  reverb(B, 0.18, 1.3); writeWav("boom.wav", B); }

// Bright shimmer: bell partials with slow decay.
const bell = (name, notes, dur, spread = 0.09, decay = 0.6, gain = 1) => {
  const B = buf(dur);
  notes.forEach((n, k) => {
    const start = Math.round(k * spread * SR); const f = midi(n);
    for (let i = 0; start + i < B[0].length; i++) {
      const t = i / SR; const e = env(t, 0.003, decay, 3);
      const v = (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.01 * t) * Math.exp(-t * 3) + 0.15 * Math.sin(TAU * f * 3.98 * t) * Math.exp(-t * 6)) * e * 0.4;
      const pan = 0.5 + 0.35 * Math.sin(k * 1.7);
      add(B, start + i, v * (1 - pan) * 2, v * pan * 2);
    }
  });
  reverb(B, 0.35, 1.2); writeWav(name, B, gain);
};
bell("shimmer.wav", [84, 88, 91, 96, 100], 2.4, 0.05, 0.9, 0.7);
bell("rec.wav", [76, 83], 1.0, 0.09, 0.35);          // recording starts
bell("ding.wav", [84, 91], 1.8, 0.06, 0.8);          // score lands
bell("unlock.wav", [72, 76, 79, 84], 2.0, 0.08, 0.7); // level unlocked

// Mouse click: two short transients (press + release).
{ const B = buf(0.15);
  for (const [at, g, f] of [[0, 1, 3800], [0.055, 0.55, 3000]]) {
    for (let i = 0; i < 0.02 * SR; i++) { const t = i / SR; const v = (rnd() * 0.6 + Math.sin(TAU * f * t)) * env(t, 0.0003, 0.004) * g; add(B, Math.round(at * SR) + i, v, v); }
  }
  biquad(B[0], "hp", 1200); biquad(B[1], "hp", 1200); writeWav("click.wav", B, 0.9); }

// Strike-through scratch for crossing out filler words.
{ const B = buf(0.3); const n = B[0].length; const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = rnd() * env(i / SR, 0.01, 0.12);
  biquad(s, "bp", (t) => 2500 + 4000 * (t / 0.3), 2);
  for (let i = 0; i < n; i++) add(B, i, s[i], s[i]); writeWav("strike.wav", B, 0.7); }

// Riser: noise + rising tone into a hit.
{ const dur = 1.2; const B = buf(dur); const n = B[0].length; const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = rnd();
  biquad(s, "bp", (t) => 400 * Math.pow(20, t / dur), 2);
  let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const e = Math.pow(t / dur, 2.2); ph += TAU * (200 * Math.pow(4, t / dur)) / SR; const v = (s[i] * 0.8 + Math.sin(ph) * 0.15) * e; add(B, i, v * (1 - 0.3 * t), v * (0.7 + 0.3 * t)); }
  reverb(B, 0.25); writeWav("riser.wav", B, 0.8); }

// ---------- music bed (120 BPM, 40 s) ----------
{
  const DUR = 40, BEAT = 0.5, BAR = 2;
  const B = buf(DUR + 2.5);
  const P = buf(DUR + 2.5); // pads, ducked by the kick
  // Chords per bar (2 s): warm major-key loop.  Notes as MIDI.
  const prog = [
    [53, 57, 60, 64], // Fmaj7
    [55, 59, 62, 67], // G
    [57, 60, 64, 67], // Am7
    [48, 52, 55, 59], // Cmaj7
  ];
  const chordAt = (bar) => prog[((bar % 4) + 4) % 4];

  // Intro drone 0-6 s: low A minor colour, dark and tense.
  for (const n of [45, 52, 57]) {
    const f = midi(n);
    for (let i = 0; i < 6.4 * SR; i++) {
      const t = i / SR; const e = Math.min(1, t / 1.5) * (t > 5.6 ? Math.max(0, 1 - (t - 5.6) / 0.8) : 1);
      const v = (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 1.003 * t + 1)) * e * 0.12;
      add(P, i, v, v);
    }
  }

  // Pads from 6 s to the end, chord per bar.
  for (let bar = 3; bar < 20; bar++) {
    const chord = bar >= 17 ? [48, 55, 59, 62, 64] : chordAt(bar - 3); // outro: Cmaj9
    const t0 = bar * BAR; const len = bar >= 17 ? DUR + 2 - t0 : BAR + 0.4;
    for (const n of chord) {
      const f = midi(n);
      for (let d = -1; d <= 1; d += 2) {
        let ph = rnd() * TAU;
        for (let i = 0; i < len * SR; i++) {
          const t = i / SR; const e = Math.min(1, t / 0.35) * Math.min(1, (len - t) / 0.4);
          ph += (TAU * f * (1 + d * 0.004)) / SR;
          const saw = 2 * ((ph / TAU) % 1) - 1;
          const v = (Math.sin(ph) * 0.6 + saw * 0.25) * e * 0.07;
          add(P, Math.round(t0 * SR) + i, d < 0 ? v : v * 0.6, d < 0 ? v * 0.6 : v);
        }
      }
    }
  }
  biquad(P[0], "lp", (t) => (t < 6 ? 700 : 1800 + 900 * Math.sin(t * 0.4))); biquad(P[1], "lp", (t) => (t < 6 ? 700 : 1800 + 900 * Math.sin(t * 0.4)));

  // Drums.
  const kick = (t0, g = 1) => { for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; const f = 48 + 110 * Math.exp(-t * 30); const v = Math.sin(TAU * f * t) * env(t, 0.002, 0.16, 3) * 0.75 * g; add(B, Math.round(t0 * SR) + i, v, v); } };
  const hat = (t0, g = 1, pan = 0.5) => { for (let i = 0; i < 0.06 * SR; i++) { const t = i / SR; const v = rnd() * env(t, 0.0005, 0.018) * 0.16 * g; add(B, Math.round(t0 * SR) + i, v * (1 - pan) * 2, v * pan * 2); } };
  const snap = (t0, g = 1) => { for (let i = 0; i < 0.2 * SR; i++) { const t = i / SR; const v = (rnd() * 0.8 + Math.sin(TAU * 1800 * t) * 0.2) * env(t, 0.001, 0.06) * 0.28 * g; add(B, Math.round(t0 * SR) + i, v, v); } };
  const kicks = [];
  for (let beat = 12; beat < 68; beat++) { // 6 s .. 34 s
    const t = beat * BEAT; const inBar = beat % 4;
    if (inBar === 0 || inBar === 2) { kick(t); kicks.push(t); }
    if (beat >= 20 && (inBar === 1 || inBar === 3)) snap(t, beat >= 40 ? 1 : 0.7);
    if (beat >= 20) { hat(t + 0.25, 1, 0.65); if (beat >= 52) hat(t, 0.6, 0.35); }
  }
  kick(34, 1.1); kicks.push(34);

  // Sidechain the pads to the kick for a modern pumping feel.
  for (let i = 0; i < P[0].length; i++) {
    const t = i / SR; let g = 1;
    for (const k of kicks) { const d = t - k; if (d >= 0 && d < 0.4) g = Math.min(g, 0.45 + 0.55 * (d / 0.4)); }
    B[0][i] += P[0][i] * g; B[1][i] += P[1][i] * g;
  }

  // Pluck arpeggio from 10 s (the product demo) to 34 s, then sparse in the outro.
  const pluck = (t0, n, g = 1, pan = 0.5) => { const f = midi(n); for (let i = 0; i < 0.5 * SR; i++) { const t = i / SR; const v = (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 20)) * env(t, 0.002, 0.12, 3) * 0.16 * g; add(B, Math.round(t0 * SR) + i, v * (1 - pan) * 2, v * pan * 2); } };
  for (let step = 40; step < 136; step++) { // 16ths? No: 8ths at 120 BPM (0.25 s)
    const t = step * 0.25; const bar = Math.floor(t / BAR);
    const ch = chordAt(bar - 3); const order = [0, 2, 1, 3, 2, 3, 1, 2];
    const n = ch[order[step % 8]] + 12 + (step % 8 === 4 ? 12 : 0);
    pluck(t, n, step % 2 ? 0.65 : 1, step % 2 ? 0.3 : 0.7);
  }
  [[34.0, 76], [34.5, 79], [35.0, 83], [36.0, 86], [37.0, 84]].forEach(([t, n], k) => pluck(t, n, 0.9 - k * 0.1, k % 2 ? 0.3 : 0.7));

  // Bass: root note per bar, from 6 s.
  for (let bar = 3; bar < 17; bar++) {
    const root = chordAt(bar - 3)[0] - 12; const f = midi(root);
    for (const off of [0, 0.75, 1.5]) {
      for (let i = 0; i < 0.42 * SR; i++) { const t = i / SR; const v = (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t)) * env(t, 0.005, 0.3, 2) * 0.22; add(B, Math.round((bar * BAR + off) * SR) + i, v, v); }
    }
  }

  reverb(B, 0.16, 1.1);
  // Master fade-out at the end.
  for (let i = 0; i < B[0].length; i++) { const t = i / SR; const g = t > 37.5 ? Math.max(0, 1 - (t - 37.5) / 2.5) : 1; B[0][i] *= g; B[1][i] *= g; }
  writeWav("music.wav", [B[0].subarray(0, DUR * SR), B[1].subarray(0, DUR * SR)]);
}

// ---------- music beds for the vertical reels ----------
// intro (0..drop): filtered drone; groove (drop..outro): pads, bass, drums, plucks; outro: resolve + fade.
function musicBed(name, { dur, drop, outro, key = 0, prog, arpOrder = [0, 2, 1, 3, 2, 3, 1, 2], hats = true }) {
  seed = 777 + key * 31 + Math.round(dur * 10);
  const BEAT = 0.5;
  const B = buf(dur + 2.5), P = buf(dur + 2.5);
  const chordAt = (t) => prog[Math.floor(Math.max(0, t - drop) / 2) % prog.length].map((n) => n + key);

  // Intro drone.
  for (const n of [45, 52, 57].map((n) => n + key)) {
    const f = midi(n);
    for (let i = 0; i < (drop + 0.4) * SR; i++) {
      const t = i / SR; const e = Math.min(1, t / 0.6) * (t > drop - 0.2 ? Math.max(0, 1 - (t - drop + 0.2) / 0.6) : 1);
      add(P, i, (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 1.003 * t + 1)) * e * 0.1);
    }
  }
  // Pads per 2 s chord from the drop; outro holds a major 9 chord.
  for (let t0 = drop; t0 < dur; t0 += 2) {
    const isOut = t0 >= outro;
    const chord = isOut ? [48, 55, 59, 62, 64].map((n) => n + key) : chordAt(t0);
    const len = isOut ? dur + 2 - t0 : 2.4;
    for (const n of chord) {
      const f = midi(n);
      for (let d = -1; d <= 1; d += 2) {
        let ph = rnd() * TAU;
        for (let i = 0; i < len * SR; i++) {
          const t = i / SR; const e = Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.4);
          ph += (TAU * f * (1 + d * 0.004)) / SR;
          const v = (Math.sin(ph) * 0.6 + (2 * ((ph / TAU) % 1) - 1) * 0.25) * e * 0.065;
          add(P, Math.round(t0 * SR) + i, d < 0 ? v : v * 0.6, d < 0 ? v * 0.6 : v);
        }
      }
    }
    if (isOut) break;
  }
  const cut = (t) => (t < drop ? 700 : 2000 + 800 * Math.sin(t * 0.5));
  biquad(P[0], "lp", cut); biquad(P[1], "lp", cut);

  const kick = (t0, g = 1) => { for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; const f = 48 + 110 * Math.exp(-t * 30); add(B, Math.round(t0 * SR) + i, Math.sin(TAU * f * t) * env(t, 0.002, 0.16, 3) * 0.75 * g); } };
  const hat = (t0, g = 1, pan = 0.5) => { for (let i = 0; i < 0.06 * SR; i++) { const t = i / SR; const v = rnd() * env(t, 0.0005, 0.018) * 0.16 * g; add(B, Math.round(t0 * SR) + i, v * (1 - pan) * 2, v * pan * 2); } };
  const snap = (t0, g = 1) => { for (let i = 0; i < 0.2 * SR; i++) { const t = i / SR; add(B, Math.round(t0 * SR) + i, (rnd() * 0.8 + Math.sin(TAU * 1800 * t) * 0.2) * env(t, 0.001, 0.06) * 0.28 * g); } };
  const kicks = [];
  for (let t = drop, b = 0; t < outro - 0.01; t += BEAT, b++) {
    if (b % 2 === 0) { kick(t); kicks.push(t); }
    if (b % 2 === 1 && t > drop + 2) snap(t, 0.85);
    if (hats) hat(t + 0.25, 1, 0.65);
  }
  kick(outro, 1.1); kicks.push(outro);
  for (let i = 0; i < P[0].length; i++) {
    const t = i / SR; let g = 1;
    for (const k of kicks) { const d = t - k; if (d >= 0 && d < 0.4) g = Math.min(g, 0.45 + 0.55 * (d / 0.4)); }
    B[0][i] += P[0][i] * g; B[1][i] += P[1][i] * g;
  }
  const pluck = (t0, n, g = 1, pan = 0.5) => { const f = midi(n); for (let i = 0; i < 0.5 * SR; i++) { const t = i / SR; const v = (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 20)) * env(t, 0.002, 0.12, 3) * 0.15 * g; add(B, Math.round(t0 * SR) + i, v * (1 - pan) * 2, v * pan * 2); } };
  for (let t = drop + 2, s = 0; t < outro - 0.01; t += 0.25, s++) {
    const ch = chordAt(t); pluck(t, ch[arpOrder[s % 8]] + 12 + (s % 8 === 4 ? 12 : 0), s % 2 ? 0.65 : 1, s % 2 ? 0.3 : 0.7);
  }
  [[0, 76], [0.5, 79], [1, 83], [2, 86]].forEach(([dt, n], k) => pluck(outro + dt, n + key, 0.9 - k * 0.1, k % 2 ? 0.3 : 0.7));
  for (let t0 = drop; t0 < outro - 0.01; t0 += 2) {
    const f = midi(chordAt(t0)[0] - 12);
    for (const off of [0, 0.75, 1.5]) for (let i = 0; i < 0.42 * SR; i++) { const t = i / SR; add(B, Math.round((t0 + off) * SR) + i, (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t)) * env(t, 0.005, 0.3, 2) * 0.22); }
  }
  reverb(B, 0.16, 1.1);
  for (let i = 0; i < B[0].length; i++) { const t = i / SR; const g = t > dur - 2 ? Math.max(0, 1 - (t - dur + 2) / 2) : 1; B[0][i] *= g; B[1][i] *= g; }
  writeWav(name, [B[0].subarray(0, dur * SR), B[1].subarray(0, dur * SR)]);
}

const WARM = [[53, 57, 60, 64], [55, 59, 62, 67], [57, 60, 64, 67], [48, 52, 55, 59]];
const LIFT = [[48, 52, 55, 59], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]];
const DREAM = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]];
musicBed("reel-launch.wav", { dur: 20, drop: 2.5, outro: 17, prog: WARM });
musicBed("reel-before-after.wav", { dur: 22, drop: 2.5, outro: 19, prog: LIFT, key: 2 });
musicBed("reel-fillers.wav", { dur: 20, drop: 2.5, outro: 17, prog: DREAM, key: -3, arpOrder: [0, 1, 2, 3, 2, 1, 3, 1] });
musicBed("reel-streak.wav", { dur: 20, drop: 2.5, outro: 15, prog: LIFT, key: -2 });
musicBed("reel-questions.wav", { dur: 24, drop: 2.5, outro: 20.5, prog: WARM, key: 5, hats: true });
