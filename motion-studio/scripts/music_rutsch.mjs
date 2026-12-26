// node scripts/music_rutsch.mjs [--timeline templates/guter-rutsch/timeline.mjs] [--out out/music_rutsch.wav]
// „Guten Rutsch“-Reel: Feel-good-House in C-Dur (120 BPM), Boing beim Wackeln, Lotusflöte bei der Rutschpartie, Drop bei der Landung der 7,
// eigene Blechmelodie, Plings zu den Vorsätzen, Schlussakkord. Alles synthetisiert.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const argv = process.argv, sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const TL = await import(pathToFileURL(resolve(sarg('timeline', 'templates/guter-rutsch/timeline.mjs'))).href), OUT = sarg('out', 'out/music_rutsch.wav');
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
/* Arrangement */
const CH = { C: [60, 64, 67], Am: [57, 60, 64], F: [57, 60, 65], G: [55, 59, 62], G7: [55, 59, 65] }, ROOT = { C: 36, Am: 33, F: 29, G: 31, G7: 31 };
function grooveBar(t0, ch, until, lvl = 1) { const ok = (x) => x < until - 1e-6;
  for (let b = 0; b < 4; b++) { const tb = t0 + b * beat; if (!ok(tb)) break; if (lvl >= 1) kick(tb, b === 0 ? 1.05 : 0.95); if (lvl >= 1 && ok(tb + beat / 2)) { bass(tb + beat / 2, ROOT[ch], beat * 0.42); bass(tb + beat / 2, ROOT[ch] + 12, beat * 0.3, 0.35); }
    if (lvl >= 2 && (b === 1 || b === 3)) clap(tb); if (ok(tb + beat / 2)) hat(tb + beat / 2, 0.75, lvl >= 2 && b === 3); if (lvl >= 2) for (const s of [1, 3]) if (ok(tb + s * step)) hat(tb + s * step, 0.35);
    if (ok(tb + beat / 2)) stab(tb + beat / 2, CH[ch], beat * 0.28, lvl >= 2 ? 1 : 0.7); } }
/* Arrangement: Intro → Wackeln → Rutschpartie (Lotusflöte) → Fall → Landung mit Drop → Vorsätze (Plings) → Schluss */
pad(0, CH.C, T.go - 0.1, 1.6); for (let i = 0; i < 12; i++) { hat(i * beat + beat / 2, 0.55); if (i % 2 === 0) glock(i * beat, [72, 76, 79, 84, 79, 76][(i / 2) % 6], 0.55); }
for (let i = 4; i < 12; i++) kick(i * beat, 0.6);
[76, 79].forEach((m, i) => stab(T.slide + i * beat, CH.C, beat * 0.3, 0.7));
// Wackeln: Boing
{ let ph = 0; voice(T.wobble, 0.9, (t) => { ph += TAU * (220 + 90 * Math.sin(t * 44) * Math.exp(-t * 3)) / SR; return Math.sin(ph) * Math.exp(-t * 3) * 0.5; }, [out(SFX, 0.3, 0.6)]); }
// Rutschpartie: Lotusflöte gleitet hinab, Fahrtwind
{ let ph = 0; const len = T.out - T.go + 0.2; voice(T.go, len, (t) => { const u = t / len, f = 1700 * Math.pow(0.22, u * u) + 6 * Math.sin(t * 34); ph += TAU * f / SR; return (Math.sin(ph) + 0.12 * Math.sin(ph * 2)) * Math.min(1, t * 30) * (u > 0.85 ? (1 - u) / 0.15 : 1) * 0.42; }, [out(SFX, 0.4, 0.6), out(REV, 0, 0.08)]);
  const f2 = svf(); voice(T.go, len, (t) => { const u = t / len; f2.run(noise(), 600 + 3000 * u, 1.2); return f2.bp * u * 0.6; }, [out(SFX, 0.6, 0.5)]); }
pad(T.go, CH.G7, T.land - T.go - 0.05, 1.0);
// die 7 fällt: kurzer fallender Pfiff, Landung
{ let ph = 0; const len = T.land - T.drop; voice(T.drop, len, (t) => { ph += TAU * (2400 - 1700 * (t / len)) / SR; return Math.sin(ph) * 0.25 * Math.min(1, t * 40); }, [out(SFX, 0, 0.5)]); }
{ let ph = 0; voice(T.land, 0.35, (t) => { ph += TAU * (90 * Math.exp(-t * 8) + 40) / SR; return Math.sin(ph) * Math.exp(-t * 12) + noise() * Math.exp(-t * 50) * 0.3; }, [out(SFX, 0, 0.8)]); }
kick(T.land, 1.3); crash(T.land, 1.1); [72, 76, 79, 84].forEach((m) => glock(T.land, m, 0.6));
// Drop: Groove mit eigener Melodie (Blech) bis zum Schluss
const PROG = ['C', 'Am', 'F', 'G'], MEL = [[[0, 76, 1], [1, 79, 1], [2, 81, 1.5], [3.5, 79, 0.5]], [[0, 76, 1], [1, 72, 1], [2, 74, 2]], [[0, 77, 1], [1, 76, 1], [2, 74, 1], [3, 72, 1]], [[0, 74, 1.5], [1.5, 76, 0.5], [2, 79, 2]]];
for (let b = 0; b < 4; b++) { const t0 = T.land + b * BAR; if (t0 >= T.end) break; grooveBar(t0, PROG[b], T.end, 2); for (const [qq, m, l] of MEL[b]) { const tt = t0 + qq * beat; if (tt < T.end - 0.05) brass(tt, m, Math.min(l * beat * 0.9, T.end - tt - 0.05), 0.8); } pad(t0, CH[PROG[b]], BAR * 0.95, 0.7); }
T.items.forEach((ti) => { glock(ti + 0.35, 88, 0.8); glock(ti + 0.45, 91, 0.6); });
// Schluss
{ const t0 = T.end; kick(t0, 1.2); crash(t0, 1); [60, 64, 67, 72].forEach((m) => brass(t0, m, 1.4, 0.55)); bass(t0, 36, 1.4, 1); pad(t0 + 0.4, [60, 64, 67, 72], DUR - t0 - 1.2, 1.3); for (let i = 0; i < 8; i++) hat(t0 + 1 + i * beat, 0.3); }
for (let i = 0; i < 10; i++) glock(T.rain + i * 0.27, [84, 88, 91, 96, 91, 88, 84, 79, 84, 88][i], 0.35);
[72, 76, 79, 84, 88].forEach((m, i) => glock(DUR - 1.7 + i * beat * 0.25, m, 0.5));
/* Hall, Master */
function reverb(inL, inR, room, damp) { const sc = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const mk = (sp) => ({ c: combs.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0, f: 0 })), a: aps.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0 })) });
  const run = (x, ch) => { let y = 0; for (const c of ch.c) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x * 0.015 + c.f * room; c.i = (c.i + 1) % c.b.length; y += o; } for (const a of ch.a) { const o = a.b[a.i]; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = o - y; } return y; };
  const L = mk(0), R = mk(23), oL = new Float32Array(N), oR = new Float32Array(N); for (let i = 0; i < N; i++) { const x = inL[i] + inR[i]; oL[i] = run(x, L); oR[i] = run(x, R); } return [oL, oR]; }
const [rvL, rvR] = reverb(REV[0], REV[1], 0.8, 0.3), ML = new Float32Array(N), MR = new Float32Array(N); let hpL = 0, hpR = 0, xl = 0, xr = 0, pk = 0;
for (let i = 0; i < N; i++) { const L = MUS[0][i] + rvL[i] + DRY[0][i], R = MUS[1][i] + rvR[i] + DRY[1][i]; hpL = 0.9974 * (hpL + L - xl); xl = L; hpR = 0.9974 * (hpR + R - xr); xr = R; ML[i] = hpL; MR[i] = hpR; pk = Math.max(pk, Math.abs(hpL), Math.abs(hpR)); }
let pk2 = 0; for (let i = 0; i < N; i++) { ML[i] = ML[i] / pk + SFX[0][i] * 0.8; MR[i] = MR[i] / pk + SFX[1][i] * 0.8; pk2 = Math.max(pk2, Math.abs(ML[i]), Math.abs(MR[i])); }
const g = 1.15 / pk2, fade = Math.round(1.0 * SR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const fd = i > N - fade ? (N - i) / fade : 1; buf.writeInt16LE(Math.round(Math.tanh(ML[i] * g) * 0.89 * fd * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(MR[i] * g) * 0.89 * fd * 32767), 46 + i * 4); }
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (Guten Rutsch: Feel-good-House mit Lotusflöte, ${DUR}s @ ${BPM} BPM)`);
