// node scripts/music_nbt.mjs [--timeline templates/next-big-thing/timeline.mjs] [--out out/music_nbt.wav]
// „The Next Big Thing“: Trailer-Beat (120 BPM). Einschläge und Braams im Intro, treibender Groove mit Swish auf jedem Schnitt,
// Wirbel und Riser zur Frage, Stille, Drop mit eigener Blechmelodie in C-Dur, Plings zu den Stempeln, Schlussakkord. Alles synthetisiert.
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
/* Arrangement */
const CH = { C: [60, 64, 67], Am: [57, 60, 64], F: [57, 60, 65], G: [55, 59, 62], G7: [55, 59, 65] }, ROOT = { C: 36, Am: 33, F: 29, G: 31, G7: 31 };
function grooveBar(t0, ch, until, lvl = 1) { const ok = (x) => x < until - 1e-6;
  for (let b = 0; b < 4; b++) { const tb = t0 + b * beat; if (!ok(tb)) break; if (lvl >= 1) kick(tb, b === 0 ? 1.05 : 0.95); if (lvl >= 1 && ok(tb + beat / 2)) { bass(tb + beat / 2, ROOT[ch], beat * 0.42); bass(tb + beat / 2, ROOT[ch] + 12, beat * 0.3, 0.35); }
    if (lvl >= 2 && (b === 1 || b === 3)) clap(tb); if (ok(tb + beat / 2)) hat(tb + beat / 2, 0.75, lvl >= 2 && b === 3); if (lvl >= 2) for (const s of [1, 3]) if (ok(tb + s * step)) hat(tb + s * step, 0.35);
    if (ok(tb + beat / 2)) stab(tb + beat / 2, CH[ch], beat * 0.28, lvl >= 2 ? 1 : 0.7); } }
/* Trailer-Werkzeuge: Einschlag (Sub-Boom + Rauschen), Braam (tiefe, verzerrte Bläser), Swish je Schnitt, Rückwärts-Becken */
function boom(t0, g = 1) { let ph = 0; voice(t0, 2.2, (t) => { ph += TAU * (32 + 70 * Math.exp(-t * 9)) / SR; return Math.tanh(Math.sin(ph) * 2.2) * Math.exp(-t * 1.6) * 0.9; }, [out(DRY, 0, g)]);
  const f = svf(); voice(t0, 1.2, (t) => { f.run(noise(), 900, 0.8); return f.lp * Math.exp(-t * 5) * 1.4; }, [out(DRY, 0, g * 0.5), out(REV, 0, g * 0.25)]); }
function braam(t0, notes, len, g = 1) { notes.forEach((m, j) => [-12, 12].forEach((cc, k) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len, (t) => { p += fq / SR; p -= Math.floor(p); const x = 2 * p - 1;
  f.run(x, 300 + 2200 * Math.exp(-t * 2.5), 1.3); return Math.tanh(f.lp * 2.5) * Math.min(1, t * 40) * Math.exp(-t * 1.2) * 0.35; }, [out(MUS, k ? 0.4 : -0.4, g), out(REV, 0, g * 0.3)]); })); }
function swish(t0, g = 1, up = false) { const f = svf(); voice(t0 - (up ? 0.12 : 0), 0.14, (t) => { const u = t / 0.14; f.run(noise(), up ? 800 + 6000 * u : 6000 - 5000 * u, 1.4); return f.bp * Math.sin(Math.PI * u) * 0.9; }, [out(SFX, (rnd() - 0.5) * 0.8, g * 0.35)]); }
function revCym(t1, len, g = 1) { const f = svf(); voice(t1 - len, len, (t) => { f.run(noise(), 6000, 0.6); return f.hp * (t / len) ** 3; }, [out(SFX, 0, g * 0.5)]); }
function roll(t0, t1, g = 1) { let tt = t0, i = 0; while (tt < t1 - 0.01) { const u = (tt - t0) / (t1 - t0); snare(tt, g * (0.35 + 0.65 * u)); tt += u < 0.5 ? step : step / 2; i++; } }

/* Intro: vier Einschläge auf THE / NEXT / BIG / THING */
T.intro.forEach((ti, i) => { boom(ti, 0.7 + i * 0.12); kick(ti, 1.2); swish(ti, 0.8, true); if (i === 3) { braam(ti, [33, 40, 45], 2.0, 1.1); crash(ti, 1); } else braam(ti, [33 + [0, 0, 3][i], 40 + [0, 0, 3][i]], 0.45, 0.8); });
/* „kommt 2027.“: Ticken, Spannung */
pad(T.kommt, [57, 60, 64], T.topics - T.kommt, 0.9); for (let i = 0; i < 12; i++) tock(T.kommt + i * step * 2, i % 4 === 0); kick(T.kommt + 0.5, 1.1); boom(T.kommt + 0.5, 0.5); riser(T.kommt + 0.3, T.topics - T.kommt - 0.3);
/* Themen: treibender Beat, jeder Schnitt mit Swish und Stab */
const TP = ['Am', 'F', 'C', 'G'];
for (let b = 0; b < 4; b++) { const t0 = T.topics + b * BAR; grooveBar(t0, TP[b], T.flash, 2); pad(t0, CH[TP[b]], BAR * 0.98, 0.6); for (let s = 0; s < 16; s++) if (s % 4 !== 0) hat(t0 + s * step, 0.25); }
for (let i = 0; i < TL.TXT.topics.length; i++) { const ti = T.topics + i * T.step; swish(ti, 0.9, true); glock(ti, [76, 81, 79, 84, 76, 77, 81, 84, 76, 79, 84, 88, 79, 83, 86, 88][i % 16], 0.35); }
crash(T.topics, 0.9); boom(T.topics, 0.6);
/* Rückblende im Achteltakt, dann die Frage: Wirbel und Steigen bis zur Stille */
for (let i = 0; i < 8; i++) { const ti = T.flash + i * T.fstep; kick(ti, 0.8 + i * 0.04); swish(ti, 0.6); stab(ti, CH.G, 0.08, 0.5); }
roll(T.flash, T.silence, 0.9); riser(T.flash, T.silence - T.flash); pad(T.ask, [55, 59, 62, 65], T.silence - T.ask, 1.0); bass(T.ask, 31, T.silence - T.ask, 0.8);
for (let i = 0; i < 6; i++) { tock(T.ask + i * 0.25, true); kick(T.ask + i * 0.25, 0.5 + i * 0.08); }
revCym(T.drop, 0.45, 1.2);
/* Drop: Logo-Einschlag, dann Groove mit eigener Blechmelodie; Stempel-Pling je Rolle */
boom(T.drop, 1.2); braam(T.drop, [36, 43, 48], 1.6, 1.1); crash(T.drop, 1.1); kick(T.drop, 1.3);
const DP = ['C', 'Am', 'F', 'G'], MEL = [[[0, 72, 1], [1, 76, 1], [2, 79, 1.5], [3.5, 77, 0.5]], [[0, 76, 1], [1, 72, 1], [2, 74, 2]], [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 72, 2]], [[0, 74, 1], [1, 76, 1], [2, 79, 2]]];
for (let b = 0; b < 4; b++) { const t0 = T.drop + b * BAR; if (t0 >= T.end) break; grooveBar(t0, DP[b], T.end, b === 0 ? 1 : 2); pad(t0, CH[DP[b]], BAR * 0.95, 0.6);
  for (const [qq, m, l] of MEL[b]) { const tt = t0 + qq * beat; if (tt > T.richtigen - 0.01 && tt < T.end - 0.05) brass(tt, m, Math.min(l * beat * 0.9, T.end - tt - 0.05), 0.75); } }
for (let i = 0; i < 8; i++) { const ti = T.roles + i * T.rstep; swish(ti, 0.8); glock(ti + 0.2, [84, 88][i % 2], 0.55); }
kick(T.finden, 1.2); crash(T.finden, 0.8); boom(T.finden, 0.6);
for (let i = 0; i < 4; i++) tock(T.kommen + i * 0.08, i === 3); boom(T.kommen, 0.7);
/* Schluss */
{ const t0 = T.end; boom(t0, 1); kick(t0, 1.2); crash(t0, 1); [60, 64, 67, 72].forEach((m) => brass(t0, m, 1.6, 0.55)); bass(t0, 36, 1.8, 1); pad(t0 + 0.4, [60, 64, 67, 72], DUR - t0 - 1.0, 1.3);
  for (let i = 0; i < 12; i++) glock(t0 + 0.6 + i * 0.22, [84, 88, 91, 96, 91, 88, 84, 79, 84, 88, 91, 96][i], 0.3); }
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
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (The Next Big Thing: Trailer-Beat, ${DUR}s @ ${BPM} BPM)`);
