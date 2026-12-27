// node scripts/music_jinglebells.mjs [--out out/music_weihnachten.wav] [--cues templates/stellenanzeige/cues.json]
// Weihnachtsvideo: „Jingle Bells“ (J. L. Pierpont, 1857, gemeinfrei) neu arrangiert und im Code synthetisiert, 160 BPM, C-Dur, 18 Takte = 27 s.
// Takt 0 Schlittenglocken-Intro · Takte 1–8 Refrain mit Glockenspiel, Kontrabass, Klavier · „Hey!“ (Takt 8, Schlag 3) = Stempel „BESETZT“
// · Takte 9–16 Refrain mit Bläsern und Schlagzeug, während der Baum entsteht · Takt 17 Schlussakkord.
// SFX: die Anzeigen-Cues (auf 160 BPM gestaucht) bis zum Textwechsel, dazu Stempel, Wegräumen, Stern.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const argv = process.argv;
const sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const OUT = sarg('out', 'out/music_weihnachten.wav'), CUES = sarg('cues', 'templates/stellenanzeige/cues.json');
const BPM = 160, beat = 60 / BPM, BAR = 4 * beat, DUR = 18 * BAR, SR = 48000, N = Math.round(DUR * SR), TAU = Math.PI * 2;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 2412;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const DRY = bus(), MUS = bus(), REV = bus(), SFX = bus();
const out = (b, pan, g) => ({ b, gl: g * Math.cos((pan + 1) * Math.PI / 4), gr: g * Math.sin((pan + 1) * Math.PI / 4) });
function voice(t0, len, fn, outs) { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + len) * SR));
  for (let i = i0; i < i1; i++) { const v = fn((i - i0) / SR); if (v === 0) continue; for (const o of outs) { o.b[0][i] += v * o.gl; o.b[1][i] += v * o.gr; } } }
function svf() { let ic1 = 0, ic2 = 0; const o = { lp: 0, bp: 0, hp: 0 };
  o.run = (x, fc, q) => { const g = Math.tan(Math.PI * Math.min(fc, SR * 0.45) / SR), k = 1 / q; const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; o.lp = v2; o.bp = v1; o.hp = x - k * v1 - v2; return v2; }; return o; }
const blep = (p, dt) => { if (p < dt) { p /= dt; return p + p - p * p - 1; } if (p > 1 - dt) { p = (p - 1) / dt; return p * p + p + p + 1; } return 0; };
function saw(f) { let p = rnd(); const dt = f / SR; return () => { p += dt; if (p >= 1) p -= 1; return 2 * p - 1 - blep(p, dt); }; }
const adsr = (t, a, d, s, len, r) => { let v; if (t < a) v = t / a; else if (t < a + d) v = 1 - (1 - s) * (t - a) / d; else v = s; if (t > len) v *= Math.max(0, 1 - (t - len) / r); return v; };

/* ---------- Instrumente ---------- */
function sleigh(t0, g = 1, pan = 0.3) {   // Schlittenglocken: viele kleine Schellen, leicht gestreut
  for (let k = 0; k < 4; k++) { const fs = [0, 1, 2, 3, 4].map(() => 4200 + rnd() * 5200), dt = k * 0.008 + rnd() * 0.006; const f = svf();
    voice(t0 + dt, 0.22, (t) => { let v = 0; for (const fq of fs) v += Math.sin(TAU * fq * t); f.run(noise(), 7000, 1.2); return (v * 0.12 + f.bp * 0.5) * Math.exp(-t * 24) * g; }, [out(DRY, pan + (k - 1.5) * 0.15, 0.2), out(REV, 0, 0.05)]); }
}
function glock(t0, m, len, g = 1) { const fq = mtof(m); voice(t0, Math.max(1.2, len + 0.8), (t) => (Math.sin(TAU * fq * t) + 0.35 * Math.sin(TAU * fq * 2.76 * t) * Math.exp(-t * 6) + 0.15 * Math.sin(TAU * fq * 5.4 * t) * Math.exp(-t * 12)) * Math.exp(-t * 2.6) * Math.min(1, t * 900) * g, [out(MUS, 0.1, 0.22), out(REV, 0, 0.12)]); }
function piano(t0, notes, len, g = 1) { notes.forEach((m, k) => { const fq = mtof(m), s = saw(fq), f = svf(); let ph = rnd() * TAU;
  voice(t0, len + 0.3, (t) => { ph += TAU * fq / SR; f.run(s(), 300 + 3800 * Math.exp(-t * 8), 0.8); return (f.lp * 0.4 + Math.sin(ph) * 0.6) * Math.min(1, t * 500) * Math.exp(-t * 4) * (t > len ? Math.max(0, 1 - (t - len) / 0.2) : 1) * g; }, [out(MUS, (k - 1.5) * 0.25, 0.1), out(REV, 0, 0.05)]); }); }
function bass(t0, m, len, g = 1) { const fq = mtof(m), s = saw(fq), f = svf(); let ph = 0;
  voice(t0, len + 0.1, (t) => { ph += TAU * fq / SR; f.run(s(), 200 + 600 * Math.exp(-t * 18), 1.0); return Math.tanh((Math.sin(ph) * 0.9 + f.lp * 0.4) * 1.4) * Math.exp(-t * 3.5) * Math.min(1, t * 600) * (t > len ? Math.max(0, 1 - (t - len) / 0.08) : 1) * g; }, [out(MUS, 0, 0.4)]); }
function brass(t0, notes, len, g = 1) { notes.forEach((m, k) => [-5, 5].forEach((c) => { const s = saw(mtof(m) * 2 ** (c / 1200)), f = svf();
  voice(t0, len + 0.2, (t) => { f.run(s(), 500 + 2600 * Math.min(1, t / 0.04) * (0.6 + 0.4 * Math.exp(-t * 3)), 1.0); return Math.tanh(f.lp * 1.4) * adsr(t, 0.02, 0.15, 0.75, len, 0.12) * g; }, [out(MUS, (k - 1) * 0.35, 0.05), out(REV, 0, 0.04)]); })); }
function kick(t0, g = 1) { let ph = 0; voice(t0, 0.35, (t) => { ph += TAU * (55 + 80 * Math.exp(-t * 30)) / SR; return Math.sin(ph) * Math.exp(-t * 10) * g; }, [out(DRY, 0, 0.45)]); }
function brush(t0, g = 1) { const f = svf(); voice(t0, 0.25, (t) => { f.run(noise(), 3500, 0.7); return f.bp * Math.exp(-t * 14) * Math.min(1, t * 200) * g; }, [out(DRY, -0.1, 0.35), out(REV, 0, 0.1)]); }
function crash(t0, g = 1) { const f = svf(); voice(t0, 2.2, (t) => { f.run(noise(), 5000, 0.6); return f.hp * Math.exp(-t * 2) * Math.min(1, t * 600); }, [out(DRY, 0.3, 0.16 * g), out(REV, -0.3, 0.1 * g)]); }

/* ---------- Arrangement ---------- */
const CH = { C: [48, [60, 64, 67]], F: [41, [60, 65, 69]], D7: [50, [60, 62, 66, 69]], G7: [43, [59, 62, 65, 67]] };
const PROG = ['C', 'C', 'C', 'C', 'F', 'C', 'D7', 'G7', 'C', 'C', 'C', 'C', 'F', 'C', 'G7', 'C'];
const A = [[[0, 76, 1], [1, 76, 1], [2, 76, 2]], [[0, 76, 1], [1, 76, 1], [2, 76, 2]], [[0, 76, 1], [1, 79, 1], [2, 72, 1.5], [3.5, 74, 0.5]], [[0, 76, 4]],
  [[0, 77, 1], [1, 77, 1], [2, 77, 1.5], [3.5, 77, 0.5]], [[0, 77, 1], [1, 76, 1], [2, 76, 1], [3, 76, 0.5], [3.5, 76, 0.5]]];
const MEL = [...A, [[0, 76, 1], [1, 74, 1], [2, 74, 1], [3, 76, 1]], [[0, 74, 2], [2, 79, 2]], ...A, [[0, 79, 1], [1, 79, 1], [2, 77, 1], [3, 74, 1]], [[0, 72, 4]]];
// Takt 0: Schlittenglocken und Bass-Auftakt
for (let i = 0; i < 8; i++) sleigh(i * beat / 2, i % 2 ? 0.6 : 1); bass(0, 43, beat * 0.9); bass(2 * beat, 47, beat * 0.9); bass(3 * beat, 50, beat * 0.9);
for (let k = 0; k < 16; k++) {
  const t0 = (k + 1) * BAR, [r, ch] = CH[PROG[k]], second = k >= 8;
  for (const [q, m, l] of MEL[k]) { glock(t0 + q * beat, m + 12, l * beat, 0.9); if (second) brass(t0 + q * beat, [m, m - 12], l * beat * 0.9, 0.9); }
  bass(t0, r - 12, beat * 0.9); bass(t0 + 2 * beat, r - 5, beat * 0.9);   // Grundton – Quinte
  piano(t0 + beat, ch, beat * 0.6, 0.9); piano(t0 + 3 * beat, ch, beat * 0.6, 0.9);
  for (let i = 0; i < 8; i++) sleigh(t0 + i * beat / 2, (i % 2 ? 0.45 : 0.85) * (second ? 1 : 0.8));
  if (second) { kick(t0); kick(t0 + 2 * beat, 0.8); brush(t0 + beat); brush(t0 + 3 * beat); }
  if (k === 7) { brass(t0 + 2 * beat, [67, 71, 74, 79], beat * 1.6, 1.4); crash(t0 + 2 * beat, 1); }   // „Hey!“ = Stempel
  if (k === 8) crash(t0, 0.8);
}
{ const t0 = 17 * BAR; piano(t0, [48, 55, 60, 64, 67, 72], BAR * 1.2, 1.2); brass(t0, [60, 64, 67, 72], BAR, 1); bass(t0, 36, BAR, 1.1); crash(t0, 1.1);
  [72, 76, 79, 84].forEach((m, i) => glock(t0 + i * beat / 2, m + 12, beat, 0.8)); for (let i = 0; i < 6; i++) sleigh(t0 + i * beat / 3, 1 - i * 0.12); }

/* ---------- SFX ---------- */
const SX = {
  click: (t0, p, g) => voice(t0, 0.05, (t) => noise() * Math.exp(-t * 180) * 0.6 + Math.sin(TAU * 2400 * t) * Math.exp(-t * 300) * 0.4, [out(SFX, p, g)]),
  pop: (t0, p, g) => voice(t0, 0.15, (t) => Math.sin(TAU * (900 * Math.exp(-t * 25) + 180) * t) * Math.exp(-t * 35) * 0.7, [out(SFX, p, g)]),
  thump: (t0, p, g) => voice(t0, 0.3, (t) => Math.sin(TAU * (90 * Math.exp(-t * 18) + 40) * t) * Math.exp(-t * 14) * 0.9, [out(SFX, p, g)]),
  whoosh: (t0, p, g) => { const f = svf(); voice(t0, 0.5, (t) => { const w = Math.sin(Math.PI * Math.min(1, t / 0.5 * 1.2)); f.run(noise(), 600 + 3000 * t, 0.8); return f.bp * w * w * 0.9; }, [out(SFX, p, g)]); },
  tick: (t0, p, g) => voice(t0, 0.03, (t) => Math.sin(TAU * 4000 * t) * Math.exp(-t * 400) * 0.3, [out(SFX, p, g)]),
  ding: (t0, p, g) => voice(t0, 0.6, (t) => (Math.sin(TAU * 1320 * t) + 0.5 * Math.sin(TAU * 1980 * t)) * Math.exp(-t * 6) * 0.3, [out(SFX, p, g)]),
  stamp: (t0, p, g) => { const f = svf(); voice(t0, 0.4, (t) => { f.run(noise(), 900, 0.8); return (Math.sin(TAU * (70 * Math.exp(-t * 12) + 45) * t) * 1.1 + f.bp * 0.8 * Math.exp(-t * 30)) * Math.exp(-t * 9); }, [out(SFX, p, g)]); },
};
let cues = [];
if (existsSync(CUES)) cues = JSON.parse(readFileSync(CUES, 'utf8')).map((c) => ({ ...c, t: c.t * 0.75 })).filter((c) => c.t < 7.4);   // Anzeigenaufbau auf 160 BPM
cues.push({ t: 7.5, sfx: 'whoosh', pan: 0.2 }, { t: 12.75, sfx: 'stamp', pan: 0 }, { t: 13.5, sfx: 'whoosh', pan: -0.2 }, { t: 16.5, sfx: 'ding', pan: 0 }, { t: 17.4, sfx: 'pop', pan: -0.2 }, { t: 17.75, sfx: 'pop', pan: 0.2 });
for (const c of cues) (SX[c.sfx] || SX.click)(c.t, c.pan || 0, 0.5);

/* ---------- Effekte, Master ---------- */
function reverb(inL, inR, room, damp) { const sc = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const mk = (sp) => ({ c: combs.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0, f: 0 })), a: aps.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0 })) });
  const run = (x, ch) => { let y = 0; for (const c of ch.c) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x * 0.015 + c.f * room; c.i = (c.i + 1) % c.b.length; y += o; }
    for (const a of ch.a) { const o = a.b[a.i]; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = o - y; } return y; };
  const L = mk(0), R = mk(23), oL = new Float32Array(N), oR = new Float32Array(N); for (let i = 0; i < N; i++) { const x = inL[i] + inR[i]; oL[i] = run(x, L); oR[i] = run(x, R); } return [oL, oR]; }
const [rvL, rvR] = reverb(REV[0], REV[1], 0.82, 0.3);
const ML = new Float32Array(N), MR = new Float32Array(N); let hpL = 0, hpR = 0, xl = 0, xr = 0, pk = 0;
for (let i = 0; i < N; i++) { const L = MUS[0][i] + rvL[i] + DRY[0][i], R = MUS[1][i] + rvR[i] + DRY[1][i]; hpL = 0.9974 * (hpL + L - xl); xl = L; hpR = 0.9974 * (hpR + R - xr); xr = R; ML[i] = hpL; MR[i] = hpR; pk = Math.max(pk, Math.abs(hpL), Math.abs(hpR)); }
let pk2 = 0; for (let i = 0; i < N; i++) { ML[i] = ML[i] / pk + SFX[0][i] * 0.6; MR[i] = MR[i] / pk + SFX[1][i] * 0.6; pk2 = Math.max(pk2, Math.abs(ML[i]), Math.abs(MR[i])); }
const g = 1.15 / pk2, fade = Math.round(1.2 * SR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const fd = i > N - fade ? (N - i) / fade : 1; buf.writeInt16LE(Math.round(Math.tanh(ML[i] * g) * 0.89 * fd * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(MR[i] * g) * 0.89 * fd * 32767), 46 + i * 4); }
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (Jingle Bells, ${DUR}s @ ${BPM} BPM, ${cues.length} sfx cues)`);
