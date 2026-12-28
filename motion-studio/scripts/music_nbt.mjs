// node scripts/music_nbt.mjs [--timeline templates/next-big-thing/timeline.mjs] [--out out/music_nbt.wav]
// „The Next Big Thing“: epischer Trailer-Score mit Druck (120 BPM, 808-Sub, Sidechain). Braams und Taikos im Intro, Streicher-Ostinato und Chor zu den Themen,
// Shepard-Riser und Stille vor dem Drop, Bläser-Hymne in F-Dur, Schlussakkord mit Chor. Eigene Komposition, alles synthetisiert.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const argv = process.argv, sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const TL = await import(pathToFileURL(resolve(sarg('timeline', 'templates/next-big-thing/timeline.mjs'))).href), OUT = sarg('out', 'out/music_nbt.wav');
const BPM = TL.BPM, beat = 60 / BPM, step = beat / 4, BAR = 4 * beat, DUR = TL.DUR, SR = 48000, N = Math.round(DUR * SR), TAU = Math.PI * 2, T = TL.T;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12), clamp = (x) => Math.max(0, Math.min(1, x));
let seed = 3112; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1, bus = () => [new Float32Array(N), new Float32Array(N)], DRY = bus(), MUS = bus(), REV = bus(), SFX = bus();
const out = (b, pan, g) => ({ b, gl: g * Math.cos((pan + 1) * Math.PI / 4), gr: g * Math.sin((pan + 1) * Math.PI / 4) });
function voice(t0, len, fn, outs) { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + len) * SR)); for (let i = i0; i < i1; i++) { const v = fn((i - i0) / SR); if (v === 0) continue; for (const o of outs) { o.b[0][i] += v * o.gl; o.b[1][i] += v * o.gr; } } }
function svf() { let ic1 = 0, ic2 = 0; const o = { lp: 0, bp: 0, hp: 0 }; o.run = (x, fc, q) => { const g = Math.tan(Math.PI * Math.min(fc, SR * 0.45) / SR), k = 1 / q; const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; o.lp = v2; o.bp = v1; o.hp = x - k * v1 - v2; return v2; }; return o; }
/* Instrumente */
function kick(t0, g = 1) { let ph = 0; voice(t0, 0.32, (t) => { ph += TAU * (48 + 130 * Math.exp(-t * 32)) / SR; return Math.tanh(Math.sin(ph) * Math.exp(-t * 11) * 2.4) * g; }, [out(DRY, 0, 0.52)]); }
function clap(t0, g = 1) { const f = svf(); voice(t0, 0.3, (t) => { let e = 0; for (const o of [0, 0.011, 0.022]) if (t >= o && t < o + 0.01) e += Math.exp(-(t - o) * 240); if (t >= 0.022) e += Math.exp(-(t - 0.022) * 18); f.run(noise() * e, 1400, 1.2); return f.bp * 1.6 * g; }, [out(DRY, 0, 0.38), out(REV, 0, 0.16 * g)]); }
function hat(t0, v, open = false) { const f = svf(); voice(t0, open ? 0.22 : 0.05, (t) => { f.run(noise(), 9500, 0.7); return f.hp * Math.exp(-t * (open ? 14 : 80)) * v; }, [out(DRY, 0.25, 0.2)]); }
function snare(t0, g = 1) { const f = svf(); voice(t0, 0.18, (t) => { f.run(noise(), 3200, 0.9); return (f.bp * 1.3 + Math.sin(TAU * 190 * t) * 0.5 * Math.exp(-t * 40)) * Math.exp(-t * 20) * g; }, [out(DRY, -0.1, 0.32), out(REV, 0, 0.1 * g)]); }
function bass(t0, m, len, g = 1) { let p = 0; const fq = mtof(m), f = svf(); voice(t0, len + 0.02, (t) => { p += fq / SR; p -= Math.floor(p); f.run((2 * p - 1) * 0.8 + Math.sin(TAU * p) * 0.6, 300 + 1100 * Math.exp(-t * 18), 1.1); return Math.tanh(f.lp * 1.6) * Math.min(1, t * 500) * (t > len ? Math.max(0, 1 - (t - len) / 0.02) : 1) * g; }, [out(DRY, 0, 0.36)]); }
function stab(t0, notes, len, g = 1) { notes.forEach((m, j) => [-9, 9].forEach((cc, k) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len + 0.15, (t) => { p += fq / SR; p -= Math.floor(p); f.run(2 * p - 1, 900 + 3200 * Math.exp(-t * 14), 0.9); return f.lp * Math.min(1, t * 300) * (t > len ? Math.max(0, 1 - (t - len) / 0.15) : 1) * g; }, [out(MUS, k ? 0.45 : -0.45, 0.06), out(REV, 0, 0.03)]); })); }
function pad(t0, notes, len, g = 1) { notes.forEach((m) => [-7, 7].forEach((cc, j) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len + 0.6, (t) => { p += fq / SR; p -= Math.floor(p); f.run(2 * p - 1, 1000, 0.7); return f.lp * Math.min(1, t / 0.4) * (t > len ? Math.max(0, 1 - (t - len) / 0.6) : 1) * g; }, [out(MUS, j ? 0.6 : -0.6, 0.028), out(REV, 0, 0.03)]); })); }
// Blech: drei leicht verstimmte Sägezähne, Filter öffnet mit dem Ansatz, etwas Vibrato
function brass(t0, m, len, g = 1, gl = 0) { const fq = mtof(m); [-6, 0, 6].forEach((cc, k) => { let p = rnd(); const f = svf(); voice(t0, len + 0.12, (t) => { const vib = 1 + 0.004 * Math.sin(TAU * 5.5 * t) * clamp((t - 0.15) * 4), bend = gl ? 2 ** (gl * clamp(t / len) / 12) : 1; p += fq * 2 ** (cc / 1200) * vib * bend / SR; p -= Math.floor(p);
  const env = Math.min(1, t / 0.03) * (t > len ? Math.max(0, 1 - (t - len) / 0.12) : 1); f.run(2 * p - 1, 700 + 2600 * Math.min(1, t * 12) * (0.75 + 0.25 * Math.exp(-t * 3)), 0.9); return f.lp * env * g; }, [out(MUS, (k - 1) * 0.25, 0.11), out(REV, 0, 0.06)]); }); }
function glock(t0, m, g = 1) { const fq = mtof(m); voice(t0, 1.5, (t) => (Math.sin(TAU * fq * t) + 0.35 * Math.sin(TAU * fq * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.6) * Math.min(1, t * 900) * g, [out(MUS, 0.15, 0.17), out(REV, 0, 0.12)]); }
function crash(t0, g = 1) { const f = svf(); voice(t0, 2.4, (t) => { f.run(noise(), 5200, 0.6); return f.hp * Math.exp(-t * 1.8) * Math.min(1, t * 600); }, [out(DRY, 0.3, 0.17 * g), out(REV, -0.3, 0.1 * g)]); }
function tock(t0, hi) { voice(t0, 0.06, (t) => (Math.sin(TAU * (hi ? 1900 : 1400) * t) * 0.7 + noise() * 0.3) * Math.exp(-t * 90), [out(DRY, hi ? 0.3 : -0.3, 0.55)]); }
function riser(t0, len) { const f = svf(); voice(t0, len, (t) => { const u = t / len; f.run(noise(), 400 + 7000 * u * u, 1.6); return f.bp * u * u * 0.9; }, [out(DRY, 0, 0.3), out(REV, 0, 0.12)]); }
/* Epischer Trailer-Score: Taiko, Braams, Streicher-Ostinato, Chor, Shepard-Riser, Bläser-Hymne. D-Moll → F-Dur beim Drop. */
const saw2 = (fq) => { let p = rnd(); return () => { p += fq / SR; p -= Math.floor(p); return 2 * p - 1; }; };
function taiko(t0, g = 1, f0 = 62) { let ph = 0; voice(t0, 1.4, (t) => { ph += TAU * (f0 * (1 + 0.6 * Math.exp(-t * 30))) / SR; return Math.sin(ph) * Math.exp(-t * 4.5) * 1.1 + noise() * Math.exp(-t * 45) * 0.5; }, [out(DRY, (rnd() - 0.5) * 0.4, g * 0.8), out(REV, 0, g * 0.35)]); }
function boom(t0, g = 1) { let ph = 0; voice(t0, 3, (t) => { ph += TAU * (28 + 60 * Math.exp(-t * 7)) / SR; return Math.tanh(Math.sin(ph) * 2.5) * Math.exp(-t * 1.1); }, [out(DRY, 0, g * 0.9)]);
  const f = svf(); voice(t0, 2, (t) => { f.run(noise(), 1400, 0.7); return f.lp * Math.exp(-t * 3) * 1.3; }, [out(DRY, 0, g * 0.4), out(REV, 0, g * 0.5)]); }
function braam(t0, notes, len, g = 1, open = 1) { notes.forEach((m) => [-14, -5, 5, 14].forEach((cc, k) => { const o1 = saw2(mtof(m) * 2 ** (cc / 1200)), f = svf();
  voice(t0, len, (t) => { const env = Math.min(1, t * 25) * Math.exp(-t * 0.9) * (t > len - 0.3 ? (len - t) / 0.3 : 1); f.run(o1(), 180 + 1800 * open * Math.exp(-t * 1.8), 1.6); return Math.tanh(f.lp * 3) * env * 0.22; }, [out(MUS, k % 2 ? 0.5 : -0.5, g), out(REV, 0, g * 0.35)]); })); }
function choir(t0, notes, len, g = 1, vow = 0) { const F = vow ? [[400, 1], [800, 0.5], [2600, 0.2]] : [[800, 1], [1150, 0.6], [2900, 0.25]];
  notes.forEach((m) => [-9, 0, 9].forEach((cc, k) => { const o1 = saw2(mtof(m) * 2 ** (cc / 1200)), fs = F.map(() => svf()); let vib = rnd() * TAU;
    voice(t0, len, (t) => { const a = Math.min(1, t / 0.6) * (t > len - 0.6 ? Math.max(0, (len - t) / 0.6) : 1), x = o1(); vib += TAU * 5.2 / SR; let y = 0; fs.forEach((f, j) => { f.run(x, F[j][0] * (1 + 0.01 * Math.sin(vib)), 6); y += f.bp * F[j][1]; }); return y * a * 0.5; },
      [out(MUS, (k - 1) * 0.6, g * 0.6), out(REV, 0, g * 0.5)]); })); }
function strings16(t0, t1, seq, g = 1, cut = 2400) { for (let i = 0, tt = t0; tt < t1 - 1e-6; i++, tt += step) { const m = seq(i, tt); if (m == null) continue; const a = saw2(mtof(m) * 1.003), b = saw2(mtof(m) * 0.997), f = svf();
  voice(tt, 0.22, (t) => { f.run((a() + b()) * 0.5, cut, 0.9); return f.lp * Math.min(1, t * 200) * Math.exp(-t * 14) * (i % 4 === 0 ? 1 : 0.7); }, [out(MUS, (i % 2 ? 0.35 : -0.35), g * 0.75), out(REV, 0, g * 0.12)]); } }
function shepard(t0, len, g = 1) { const n = 6; voice(t0, len, (t) => { const u = t / len; let y = 0; for (let k = 0; k < n; k++) { const pos = (k / n + u * 1.5) % 1, fq = 55 * 2 ** (pos * n), w = Math.sin(Math.PI * pos) ** 2; y += Math.sin(TAU * fq * t + k) * w; } return y * 0.18 * Math.min(1, u * 3); }, [out(SFX, 0, g * 0.5), out(REV, 0, g * 0.15)]); }
function revSwell(t1, len, g = 1) { const f = svf(); voice(t1 - len, len, (t) => { f.run(noise(), 2500 + 6000 * (t / len), 0.6); return (f.hp + f.bp) * (t / len) ** 3; }, [out(SFX, 0, g * 0.6), out(REV, 0, g * 0.2)]); }
function swish(t0, g = 1) { const f = svf(); voice(t0 - 0.12, 0.16, (t) => { const u = t / 0.16; f.run(noise(), 800 + 6000 * u, 1.4); return f.bp * Math.sin(Math.PI * u) * 0.9; }, [out(SFX, (rnd() - 0.5) * 0.8, g * 0.3)]); }
const D = { Dm: [50, 53, 57], Bb: [46, 50, 53], F: [53, 57, 60], C: [48, 52, 55], Gm: [55, 58, 62], A: [49, 52, 57] }, R = { Dm: 38, Bb: 34, F: 41, C: 36, Gm: 43, A: 33 };

/* Mehr Druck: Kick mit 808-Sub und Klick, Sidechain-Pumpen auf Musik und Hall, verzerrter 808-Bass, Snare-Wirbel */
const SCH = new Float32Array(N).fill(1);
function duck(t0, depth = 0.6, rel = 0.16) { const i0 = Math.round(t0 * SR), n = Math.round(rel * 4 * SR); for (let i = 0; i < n && i0 + i < N; i++) { if (i0 + i < 0) continue; const v = 1 - depth * Math.exp(-(i / SR) / rel); if (v < SCH[i0 + i]) SCH[i0 + i] = v; } }
function kickB(t0, g = 1) { kick(t0, g); let ph = 0; voice(t0, 0.55, (t) => { ph += TAU * (46 + 90 * Math.exp(-t * 22)) / SR; return Math.tanh(Math.sin(ph) * 3) * Math.exp(-t * 6) * 0.9; }, [out(DRY, 0, g * 0.85)]);
  const f = svf(); voice(t0, 0.012, (t) => { f.run(noise(), 5000, 0.7); return f.hp * (1 - t / 0.012); }, [out(DRY, 0, g * 0.5)]); duck(t0); }
function sub808(t0, m, len, g = 1) { let ph = 0; const fq = mtof(m); voice(t0, len, (t) => { ph += TAU * fq * (1 + 0.5 * Math.exp(-t * 40)) / SR; const e = Math.min(1, t * 300) * (t > len - 0.04 ? (len - t) / 0.04 : 1) * (0.6 + 0.4 * Math.exp(-t * 3)); return Math.tanh(Math.sin(ph) * 2.6) * e * 0.75; }, [out(DRY, 0, g)]); }
function roll(t0, t1, g = 1) { let tt = t0; while (tt < t1 - 0.01) { const u = (tt - t0) / (t1 - t0); snare(tt, g * (0.35 + 0.65 * u)); tt += u < 0.5 ? step : step / 2; } }
/* Intro: vier Einschläge, der letzte riesig mit Chor */
T.intro.forEach((ti, i) => { const big = i === 3; boom(ti, 0.7 + i * 0.15); taiko(ti, 1.1, 55); kickB(ti, 1.2); braam(ti, [26, 33, 38].map((m) => m + [0, 0, 3, 0][i]), big ? 2.2 : 0.48, big ? 1.3 : 0.9, big ? 1 : 0.6); if (big) { crash(ti, 1.1); choir(ti, [62, 65, 69], 1.6, 1); } });
/* „kommt 2027.“: Uhr tickt, Streicher-Puls, Taiko-Aufbau */
for (let i = 0; i < 12; i++) tock(T.kommt + i * step * 2, i % 2 === 0);
strings16(T.kommt, T.topics, (i) => [38, 38, 50, 38][i % 4], 0.8, 1200); riser(T.kommt + 0.2, T.topics - T.kommt - 0.2);
[0, 0.75, 1.0, 1.25].forEach((o) => taiko(T.kommt + 0.5 + o * 0.8, 0.8));
/* Themen (16 × 0,5 s): Ostinato, Taikos, Backbeat; Chor ab Takt 3 */
const TP = ['Dm', 'Bb', 'F', 'C'], OST = [0, 0, 12, 0, 7, 0, 12, 15];
for (let b = 0; b < 4; b++) { const t0 = T.topics + b * BAR, ch = TP[b], r = R[ch] + 12;
  strings16(t0, t0 + BAR, (i) => r + OST[i % 8], 1, 2000 + b * 400); bass(t0, R[ch] - 12 + 12, BAR * 0.95, 0.8); braam(t0, [R[ch] - 12, R[ch] - 5], BAR, 0.45, 0.3);
  for (let k = 0; k < 4; k++) { const tb = t0 + k * beat; kickB(tb, 1); taiko(tb, 0.6 + (k === 0 ? 0.3 : 0), 70); if (k % 2) { snare(tb, 1); clap(tb, 0.5); } hat(tb + beat / 2, 0.5); }
  if (b >= 2) choir(t0, D[ch].map((m) => m + 12), BAR, 0.8); crash(t0, 0.5); }
TL.TXT.topics.forEach((_, i) => { swish(T.topics + i * T.step, 0.9); glock(T.topics + i * T.step, [74, 77, 81, 86][i % 4] + (i >= 8 ? 3 : 0), 0.25); });
/* Rückblende: Taiko in Achteln, dann Frage: nur Herzschlag, Shepard-Riser, Streicher-Tremolo, Chor schwillt */
for (let i = 0; i < 8; i++) { taiko(T.flash + i * T.fstep, 0.6 + i * 0.06, 75 + i * 3); swish(T.flash + i * T.fstep, 0.5); }
strings16(T.flash, T.silence, (i) => 50 + [0, 3, 7, 12][Math.floor(i / 4) % 4], 0.9, 3500); shepard(T.flash, T.silence - T.flash, 1.2);
const NW = TL.TXT.ask.flat().length; for (let i = 0; i < NW; i++) { boom(T.ask + i * T.wstep, 0.25 + i * 0.05); tock(T.ask + i * T.wstep, true); }
choir(T.ask, [57, 62, 65, 69], T.silence - T.ask + 0.2, 1.1, 1); braam(T.ask, [26, 33], T.silence - T.ask, 0.6, 0.4);
revSwell(T.drop, 0.5, 1.3);
/* Drop: F-Dur, volle Hymne */
boom(T.drop, 1.4); braam(T.drop, [29, 36, 41], 2.4, 1.3, 1); crash(T.drop, 1.2); kickB(T.drop, 1.4); taiko(T.drop, 1.3, 50); choir(T.drop, [65, 69, 72, 77], 2, 1.1);
const DP = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'F'], STOP = (x) => x >= T.flip - 0.5 - 1e-6 && x < T.flip - 1e-6, HYM = [[[0, 72, 1.5], [1.5, 74, 0.5], [2, 76, 1], [3, 77, 1]], [[0, 79, 2], [2, 76, 1], [3, 72, 1]], [[0, 74, 1.5], [1.5, 76, 0.5], [2, 77, 1], [3, 74, 1]], [[0, 77, 1], [1, 76, 1], [2, 74, 1], [3, 72, 1]]];
for (let b = 0; b < 7; b++) { const t0 = T.drop + b * BAR, ch = DP[b], bEnd = Math.min(t0 + BAR, T.end); if (t0 >= T.end - 1e-6) break;
  strings16(t0, Math.min(t0 + BAR, T.end), (i) => R[ch] + 12 + [0, 12, 7, 12, 0, 12, 7, 15][i % 8] - (ch === 'Dm' && [7].includes(i % 8) ? 0 : 0), 1, 3200); bass(t0, R[ch], bEnd - t0 - 0.05, 0.7); sub808(t0, R[ch] - 12, Math.min(beat * 1.4, bEnd - t0), 1); if (t0 + beat * 1.5 < bEnd) sub808(t0 + beat * 1.5, R[ch] - 12, Math.min(beat * 1.2, bEnd - t0 - beat * 1.5), 0.9); if (t0 + beat * 3 < bEnd) sub808(t0 + beat * 3, R[ch] - 12 + (b % 2 ? 7 : 12), Math.min(beat * 0.9, bEnd - t0 - beat * 3), 0.8);
  choir(t0, D[ch].map((m) => m + 12), bEnd - t0, 0.9); pad(t0, D[ch].map((m) => m + 12), (bEnd - t0) * 0.95, 0.5);
  if (bEnd - t0 > BAR * 0.9 && !STOP(t0 + BAR - beat)) roll(t0 + BAR - beat, t0 + BAR, 0.8); for (let k = 0; k < 4; k++) { const tb = t0 + k * beat; if (tb >= bEnd - 1e-6) break; if (STOP(tb)) continue; kickB(tb, 1.15); if (k % 2) { snare(tb, 1.2); clap(tb, 0.7); } taiko(tb + beat / 2, 0.5, 80); hat(tb + beat / 2, 0.6, k === 3); for (const s of [1, 3]) hat(tb + s * step, 0.3); }
  for (const [qq, m, l] of HYM[b % 4]) { const tt = t0 + qq * beat; if (tt >= T.drop + 0.4 && tt < T.end - 0.1) { brass(tt, m, l * beat * 0.95, 0.9); brass(tt, m - 12, l * beat * 0.95, 0.6); } }
  if (b > 0) crash(t0, 0.7); }
for (let i = 0; i < 8; i++) { const ti = T.roles + i * T.rstep + 0.25; taiko(ti, 0.5, 90); glock(ti, [84, 88, 91, 89][i % 4], 0.5); }
boom(T.mitten, 0.9); taiko(T.mitten, 1.1, 55); TL.MESSEN.forEach((m, k) => { const tk = T.messen + k * T.mstep; taiko(tk, m[3] ? 0.9 : 0.55, m[3] ? 60 : 85); glock(tk, [84, 86, 88, 89, 91, 93][k], m[3] ? 0.6 : 0.4); tock(tk, k % 2 === 0); if (m[3]) boom(tk, 0.4); });
boom(T.mhl, 0.6); taiko(T.mhl, 1.0, 55); [77, 81, 84].forEach((m, i) => glock(T.mhl + i * 0.04, m, 0.4));
boom(T.seal, 0.7); taiko(T.seal, 1.0, 58); [72, 77, 81, 84].forEach((m, i) => glock(T.seal + 0.04 + i * 0.05, m, 0.45)); glock(T.end + 0.3, 89, 0.4); taiko(T.end + 0.3, 0.6, 70);
boom(T.markt, 1.2); kickB(T.markt, 1.3); taiko(T.markt, 1.2, 50); crash(T.markt, 1); braam(T.markt, [29, 36, 41], 1.4, 0.9, 1); for (let k = 1; k <= 34; k++) { const tt = T.jahre + 0.1 + 0.6 * (1 - Math.cbrt(1 - k / 34)); if (k % 2 === 0 || k > 28) tock(tt, k > 30); } riser(T.flip - 0.5, 0.5); revSwell(T.flip, 0.4, 1);
boom(T.flip, 1.4); kickB(T.flip, 1.4); taiko(T.flip, 1.3, 50); crash(T.flip, 1.2); choir(T.flip, [65, 69, 72, 77], 1.8, 1.1); [77, 81, 84, 89].forEach((m, i) => glock(T.flip + 0.1 + i * 0.07, m, 0.6));

/* Raketen bei „Auf ein starkes 2027!“: Pfeifen beim Steigen, Knall und Knistern beim Zerplatzen */
TL.ROCKETS.forEach(([tl, fx], ri) => { const pan = (fx - 0.5) * 1.4, dens = TL.ROCKETS.filter(([t2]) => Math.abs(t2 - tl) < 0.15).length, gd = 1 / Math.sqrt(dens); let ph = 0; voice(tl, TL.RISE, (t) => { const u = t / TL.RISE; ph += TAU * (900 + 1800 * u) / SR; return (Math.sin(ph) * 0.5 + noise() * 0.25) * Math.min(1, t * 20) * (1 - u * 0.3) * 0.35; }, [out(SFX, pan, 0.5 * gd)]);
  const tb = tl + TL.RISE; boom(tb, 0.35 * gd); let p2 = 0; voice(tb, 0.25, (t) => { p2 += TAU * (70 + 60 * Math.exp(-t * 20)) / SR; return Math.sin(p2) * Math.exp(-t * 14) + noise() * Math.exp(-t * 30) * 0.8; }, [out(SFX, pan, 0.8 * gd), out(REV, 0, 0.3 * gd)]);
  for (let k = 0; k < 22; k++) { const tc = tb + 0.25 + Math.pow(rnd(), 0.7) * 1.2, f = svf(); voice(tc, 0.02, (t) => { f.run(noise(), 6000, 0.8); return f.hp * (1 - t / 0.02); }, [out(SFX, pan + (rnd() - 0.5) * 0.6, 0.35 * gd * (1 - (tc - tb) / 1.6))]); } });
/* Finale der Raketen: großer Einschlag */
{ const tf = 26.0 + TL.RISE; boom(tf, 1.2); kickB(tf, 1.2); crash(tf, 1.1); taiko(tf, 1.2, 50); }
/* Schluss: riesiger F-Dur-Akkord, Chor, Glocken */
{ const t0 = T.end; boom(t0, 1.4); kickB(t0, 1.3); taiko(t0, 1.3, 50); crash(t0, 1.2); braam(t0, [29, 36, 41, 45], DUR - t0, 1.1, 0.8); choir(t0, [65, 69, 72, 77], DUR - t0, 1.2);
  [65, 69, 72, 77].forEach((m) => brass(t0, m, 2.2, 0.7)); bass(t0, 29, DUR - t0, 1); for (let i = 0; i < 12; i++) glock(t0 + 0.6 + i * 0.22, [84, 89, 93, 96, 93, 89, 84, 81, 84, 89, 93, 96][i], 0.3); }
/* Hall, Master */
function reverb(inL, inR, room, damp) { const sc = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const mk = (sp) => ({ c: combs.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0, f: 0 })), a: aps.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0 })) });
  const run = (x, ch) => { let y = 0; for (const c of ch.c) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x * 0.015 + c.f * room; c.i = (c.i + 1) % c.b.length; y += o; } for (const a of ch.a) { const o = a.b[a.i]; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = o - y; } return y; };
  const L = mk(0), R = mk(23), oL = new Float32Array(N), oR = new Float32Array(N); for (let i = 0; i < N; i++) { const x = inL[i] + inR[i]; oL[i] = run(x, L); oR[i] = run(x, R); } return [oL, oR]; }
const [rvL, rvR] = reverb(REV[0], REV[1], 0.84, 0.3), ML = new Float32Array(N), MR = new Float32Array(N); let hpL = 0, hpR = 0, xl = 0, xr = 0, pk = 0;
for (let i = 0; i < N; i++) { const L = (MUS[0][i] + rvL[i]) * SCH[i] + DRY[0][i] * 1.25, R = (MUS[1][i] + rvR[i]) * SCH[i] + DRY[1][i] * 1.25; hpL = 0.9974 * (hpL + L - xl); xl = L; hpR = 0.9974 * (hpR + R - xr); xr = R; ML[i] = hpL; MR[i] = hpR; pk = Math.max(pk, Math.abs(hpL), Math.abs(hpR)); }
let pk2 = 0; for (let i = 0; i < N; i++) { ML[i] = ML[i] / pk + SFX[0][i] * 0.8; MR[i] = MR[i] / pk + SFX[1][i] * 0.8; pk2 = Math.max(pk2, Math.abs(ML[i]), Math.abs(MR[i])); }
const g = 1.55 / pk2, fade = Math.round(1.0 * SR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const fd = i > N - fade ? (N - i) / fade : 1; buf.writeInt16LE(Math.round(Math.tanh(ML[i] * g) * 0.89 * fd * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(MR[i] * g) * 0.89 * fd * 32767), 46 + i * 4); }
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (The Next Big Thing: epischer Trailer-Score, ${DUR}s @ ${BPM} BPM)`);
