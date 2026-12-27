// node scripts/music_weihnachtskarte.mjs [--timeline templates/weihnachtskarte/timeline.mjs] [--out out/music_weihnachtskarte.wav]
// Weihnachtskarten-Reel: ruhige, festliche Musik in F-Dur (120 BPM): Spieluhr-Arpeggio, Klavierpuls auf 1 und 3, Streicher, Schlittenglöckchen,
// eigene Glockenmelodie, Pauke und Schwelle zum Logo, Schlussakkord. Alles synthetisiert.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const argv = process.argv, sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const TL = await import(pathToFileURL(resolve(sarg('timeline', 'templates/weihnachtskarte/timeline.mjs'))).href), OUT = sarg('out', 'out/music_weihnachtskarte.wav');
const BPM = TL.BPM, beat = 60 / BPM, step = beat / 4, BAR = 4 * beat, DUR = TL.DUR, SR = 48000, N = Math.round(DUR * SR), TAU = Math.PI * 2, T = TL.T;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12), clamp = (x) => Math.max(0, Math.min(1, x));
let seed = 3112; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1, bus = () => [new Float32Array(N), new Float32Array(N)], DRY = bus(), MUS = bus(), REV = bus(), SFX = bus();
const out = (b, pan, g) => ({ b, gl: g * Math.cos((pan + 1) * Math.PI / 4), gr: g * Math.sin((pan + 1) * Math.PI / 4) });
function voice(t0, len, fn, outs) { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + len) * SR)); for (let i = i0; i < i1; i++) { const v = fn((i - i0) / SR); if (v === 0) continue; for (const o of outs) { o.b[0][i] += v * o.gl; o.b[1][i] += v * o.gr; } } }
function svf() { let ic1 = 0, ic2 = 0; const o = { lp: 0, bp: 0, hp: 0 }; o.run = (x, fc, q) => { const g = Math.tan(Math.PI * Math.min(fc, SR * 0.45) / SR), k = 1 / q; const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; o.lp = v2; o.bp = v1; o.hp = x - k * v1 - v2; return v2; }; return o; }
/* Instrumente */
// Celesta/Spieluhr: Sinus mit hellem Teilton, kurzer Anschlag
function celesta(t0, m, g = 1, pan = 0.2) { const fq = mtof(m); voice(t0, 1.8, (t) => (Math.sin(TAU * fq * t) + 0.4 * Math.sin(TAU * fq * 4 * t) * Math.exp(-t * 9) + 0.15 * Math.sin(TAU * fq * 2 * t)) * Math.exp(-t * 2.4) * Math.min(1, t * 1200) * g, [out(MUS, pan, 0.16), out(REV, 0, 0.12)]); }
// Klavier: additive Teiltöne mit eigenen Abklingzeiten, leicht verstimmt
function piano(t0, m, len, g = 1, pan = 0) { const fq = mtof(m); voice(t0, len + 1.2, (t) => { let v = 0; for (let h = 1; h <= 7; h++) v += Math.sin(TAU * fq * h * (1 + 0.0004 * h * h) * t) * Math.exp(-t * (0.8 + h * 0.9)) / (h ** 1.3); const rel = t > len ? Math.exp(-(t - len) * 5) : 1; return v * Math.min(1, t * 400) * rel * g; }, [out(MUS, pan, 0.2), out(REV, 0, 0.1)]); }
// Streicher: verstimmte Sägezähne, langsamer Einsatz, weicher Filter
function strings(t0, notes, len, g = 1) { notes.forEach((m, j) => [-8, 0, 8].forEach((cc) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len + 1.0, (t) => { p += fq * (1 + 0.003 * Math.sin(TAU * 5 * t + j)) / SR; p -= Math.floor(p); f.run(2 * p - 1, 1400 + 500 * Math.sin(t * 0.7), 0.7); const env = Math.min(1, t / 0.7) * (t > len ? Math.max(0, 1 - (t - len) / 1.0) : 1); return f.lp * env * g; }, [out(MUS, (j - 1) * 0.35, 0.045), out(REV, 0, 0.05)]); })); }
function bassS(t0, m, len, g = 1) { const fq = mtof(m); voice(t0, len + 0.3, (t) => (Math.sin(TAU * fq * t) + 0.25 * Math.sin(TAU * fq * 2 * t)) * Math.min(1, t * 60) * Math.exp(-t * 0.6) * (t > len ? Math.max(0, 1 - (t - len) / 0.3) : 1) * g, [out(MUS, 0, 0.3)]); }
function bell(t0, m, g = 1) { const fq = mtof(m); voice(t0, 3, (t) => (Math.sin(TAU * fq * t) + 0.5 * Math.sin(TAU * fq * 2.76 * t) * Math.exp(-t * 3) + 0.25 * Math.sin(TAU * fq * 5.4 * t) * Math.exp(-t * 6)) * Math.exp(-t * 1.3) * Math.min(1, t * 900) * g, [out(MUS, -0.15, 0.12), out(REV, 0, 0.16)]); }
function sleigh(t0, g = 1) { const f = svf(); voice(t0, 0.16, (t) => { f.run(noise(), 8000, 0.8); return f.hp * (0.6 + 0.4 * Math.sin(TAU * 90 * t)) * Math.exp(-t * 28) * g; }, [out(DRY, 0.35, 0.09), out(REV, 0, 0.02)]); }
function swell(t0, len, g = 1) { const f = svf(); voice(t0, len + 0.05, (t) => { const u = t / len; f.run(noise(), 2500 + 6000 * u, 0.7); return f.hp * u ** 3 * g; }, [out(DRY, 0, 0.16), out(REV, 0, 0.1)]); }
function timp(t0, m, g = 1) { let ph = 0; const fq = mtof(m); voice(t0, 1.4, (t) => { ph += TAU * fq * (1 + 0.1 * Math.exp(-t * 30)) / SR; return (Math.sin(ph) * Math.exp(-t * 2.2) + noise() * Math.exp(-t * 60) * 0.25) * g; }, [out(DRY, 0, 0.35), out(REV, 0, 0.12)]); }
/* Arrangement: F | Dm | Bb | C | Dm | Bb | F (Logo) | C | F (Schluss) – ein Takt = 2 s */
const CH = { F: [53, 57, 60, 65], Dm: [50, 57, 62, 65], Bb: [50, 53, 58, 62], C: [52, 55, 60, 64], Gm: [50, 55, 58, 62] }, ROOT = { F: 41, Dm: 38, Bb: 34, C: 36, Gm: 43 };
const PROG = ['F', 'Dm', 'Bb', 'C', 'Dm', 'Bb', 'F', 'C', 'F', 'F'];
PROG.forEach((ch, b) => { const t0 = b * BAR, n = CH[ch]; if (t0 >= DUR - 0.1) return; const fin = b >= 8;
  // Spieluhr-Arpeggio in Achteln, ab Takt 2 auch eine Oktave höher
  if (!fin) for (let i = 0; i < 8; i++) { const m = n[[0, 1, 2, 3, 2, 1, 2, 3][i] ] + 12; celesta(t0 + i * beat / 2, m, (i % 2 ? 0.55 : 0.8) * (b >= 6 ? 1.1 : 1), i % 2 ? 0.35 : -0.1); }
  // Klavier-Puls auf 1 und 3 (wie der Herzschlag des Aufbaus)
  if (!fin) for (const bb of [0, 2]) { n.forEach((m, j) => piano(t0 + bb * beat + j * 0.012, m, beat * 1.8, 0.7 + (bb === 0 ? 0.2 : 0))); }
  if (b >= 1 && !fin) bassS(t0, ROOT[ch], BAR * 0.95, 0.9);
  if (b >= 2 && !fin) strings(t0, n.map((m) => m + 12), BAR, b >= 6 ? 1.6 : b >= 4 ? 1.0 : 0.6);
  if (b >= 4 && !fin) for (let i = 0; i < 8; i++) sleigh(t0 + i * beat / 2, i % 2 ? 0.6 : 1); });
// Melodie (eigene) als Glocken ab Takt 4, Höhepunkt beim Logo
const MEL = [[4, [[0, 77, 1], [1, 74, 1], [2, 72, 1.5], [3.5, 74, 0.5]]], [5, [[0, 77, 1.5], [1.5, 74, 0.5], [2, 79, 2]]], [6, [[0, 81, 2], [2, 79, 1], [3, 77, 1]]], [7, [[0, 76, 1], [1, 77, 1], [2, 79, 2]]]];
for (const [b, ns] of MEL) for (const [qq, m, l] of ns) { bell(b * BAR + qq * beat, m, 0.9); if (b >= 6) celesta(b * BAR + qq * beat, m + 12, 0.5, -0.3); }
// Aufbau zum Logo: Pauke, Schwelle, dann großer Akkord
swell(T.disc - 1.6, 1.6, 1); for (let i = 0; i < 8; i++) timp(T.disc - 1 + i * 0.125, 41, 0.25 + i * 0.06); timp(T.disc, 41, 1.1);
[65, 69, 72, 77, 81].forEach((m, i) => bell(T.disc + i * 0.03, m, 0.5));
// Schluss: F-Dur, ausklingend, Glockenspiel-Funkeln
{ const t0 = 8 * BAR; CH.F.concat([69, 72, 77]).forEach((m, j) => piano(t0 + j * 0.02, m, DUR - t0 - 1, 0.8)); bassS(t0, 29, DUR - t0 - 1, 1); strings(t0, [65, 69, 72, 77], DUR - t0 - 1.5, 1.3); [77, 81, 84, 89].forEach((m, i) => celesta(t0 + 0.4 + i * 0.18, m, 0.6)); bell(T.twinkle, 89, 0.5); bell(T.twinkle + 0.5, 84, 0.4); }
// kleine Glöckchen zu den Bauschritten
[T.col, T.gable + 0.9, T.frame + 1.0, T.bottom + 1.0, T.snow, T.medal, T.rays].forEach((tt, i) => celesta(tt, [89, 84, 86, 89, 91, 84, 88][i], 0.45, 0.4));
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
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (Weihnachtskarte: Celesta, Klavier, Streicher, ${DUR}s @ ${BPM} BPM)`);
