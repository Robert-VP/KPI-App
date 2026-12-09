// node scripts/music_xmas_trap.mjs [--timeline templates/xmas-pov/timeline.mjs] [--out out/music_xmas_pov.wav]
// Instagram-POV-Reel: Klingelton (eigene Melodie) bis zum Annehmen, dann „Jingle Bells“ (gemeinfrei) als Trap-Remix: 808 mit Glide,
// Hi-Hat-Rolls, Clap auf 3, Schlittenglocken, Glockenspiel. Vor dem Stempel kurzer Stopp, dann großer Schlag. 140 BPM, C-Dur.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const argv = process.argv, sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const TL = await import(pathToFileURL(resolve(sarg('timeline', 'templates/xmas-pov/timeline.mjs'))).href), OUT = sarg('out', 'out/music_xmas_pov.wav');
const BPM = TL.BPM, beat = 60 / BPM, step = beat / 4, BAR = 4 * beat, DUR = TL.DUR, SR = 48000, N = Math.round(DUR * SR), TAU = Math.PI * 2, M = TL.MUSIC;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 1224; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = () => rnd() * 2 - 1, bus = () => [new Float32Array(N), new Float32Array(N)], DRY = bus(), MUS = bus(), REV = bus(), SFX = bus();
const out = (b, pan, g) => ({ b, gl: g * Math.cos((pan + 1) * Math.PI / 4), gr: g * Math.sin((pan + 1) * Math.PI / 4) });
function voice(t0, len, fn, outs) { const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + len) * SR)); for (let i = i0; i < i1; i++) { const v = fn((i - i0) / SR); if (v === 0) continue; for (const o of outs) { o.b[0][i] += v * o.gl; o.b[1][i] += v * o.gr; } } }
function svf() { let ic1 = 0, ic2 = 0; const o = { lp: 0, bp: 0, hp: 0 }; o.run = (x, fc, q) => { const g = Math.tan(Math.PI * Math.min(fc, SR * 0.45) / SR), k = 1 / q; const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; o.lp = v2; o.bp = v1; o.hp = x - k * v1 - v2; return v2; }; return o; }
/* Instrumente */
function marimba(t0, m, g = 1) { const fq = mtof(m); voice(t0, 0.6, (t) => (Math.sin(TAU * fq * t) + 0.3 * Math.sin(TAU * fq * 4 * t) * Math.exp(-t * 30)) * Math.exp(-t * 7) * Math.min(1, t * 800) * g, [out(MUS, 0, 0.3), out(REV, 0, 0.08)]); }
function glock(t0, m, g = 1) { const fq = mtof(m); voice(t0, 1.4, (t) => (Math.sin(TAU * fq * t) + 0.35 * Math.sin(TAU * fq * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.8) * Math.min(1, t * 900) * g, [out(MUS, 0.1, 0.2), out(REV, 0, 0.12)]); }
function sleigh(t0, g = 1) { for (let k = 0; k < 3; k++) { const fs = [0, 1, 2, 3].map(() => 4500 + rnd() * 5000), f = svf(); voice(t0 + k * 0.007, 0.18, (t) => { let v = 0; for (const fq of fs) v += Math.sin(TAU * fq * t); f.run(noise(), 7500, 1.2); return (v * 0.12 + f.bp * 0.5) * Math.exp(-t * 26) * g; }, [out(DRY, 0.35 - k * 0.2, 0.16)]); } }
function kick(t0, g = 1) { let ph = 0; voice(t0, 0.3, (t) => { ph += TAU * (50 + 120 * Math.exp(-t * 35)) / SR; return Math.tanh(Math.sin(ph) * Math.exp(-t * 14) * 2.5) * g; }, [out(DRY, 0, 0.5)]); }
function k808(t0, m, len, m2 = null, g = 1) { let ph = 0; const f1 = mtof(m), f2 = mtof(m2 ?? m); voice(t0, len + 0.05, (t) => { const u = Math.min(1, t / len), fq = (m2 === null ? f1 : f1 + (f2 - f1) * clamp((u - 0.55) * 3)) * (1 + 1.2 * Math.exp(-t * 40)); ph += TAU * fq / SR; return Math.tanh(Math.sin(ph) * 2.3) * (t > len ? Math.max(0, 1 - (t - len) / 0.05) : 1) * Math.min(1, t * 400) * g; }, [out(DRY, 0, 0.42)]); }
const clamp = (x) => Math.max(0, Math.min(1, x));
function clap(t0, g = 1) { const f = svf(); voice(t0, 0.35, (t) => { let e = 0; for (const o of [0, 0.01, 0.02]) if (t >= o && t < o + 0.01) e += Math.exp(-(t - o) * 250); if (t >= 0.02) e += Math.exp(-(t - 0.02) * 15); f.run(noise() * e, 1500, 1.3); return f.bp * 1.7 * g; }, [out(DRY, 0, 0.45), out(REV, 0, 0.2 * g)]); }
function hat(t0, v) { const f = svf(); voice(t0, 0.05, (t) => { f.run(noise(), 9000, 0.7); return f.hp * Math.exp(-t * 80) * v; }, [out(DRY, 0.25, 0.22)]); }
function pad(t0, notes, len, g = 1) { notes.forEach((m) => [-7, 7].forEach((c, j) => { let p = rnd(); const fq = mtof(m) * 2 ** (c / 1200), f = svf(); voice(t0, len + 0.5, (t) => { p += fq / SR; p -= Math.floor(p); f.run(2 * p - 1, 1100, 0.7); return f.lp * Math.min(1, t / 0.3) * (t > len ? Math.max(0, 1 - (t - len) / 0.5) : 1) * g; }, [out(MUS, j ? 0.6 : -0.6, 0.03), out(REV, 0, 0.03)]); })); }
function crash(t0, g = 1) { const f = svf(); voice(t0, 2, (t) => { f.run(noise(), 5000, 0.6); return f.hp * Math.exp(-t * 2) * Math.min(1, t * 600); }, [out(DRY, 0.3, 0.16 * g), out(REV, -0.3, 0.1 * g)]); }
/* Klingelton bis zum Annehmen (eigene Melodie) */
const ringtone = (a, b) => { for (let t0 = a; t0 < b - 0.2; t0 += beat * 2) [76, 79, 84, 79, 83, 81].forEach((m, i) => { if (t0 + i * step * 1.33 < b - 0.15) marimba(t0 + i * step * 1.33, m, 0.9); }); };
ringtone(0.3, M.drop); if (M.ring2) ringtone(M.ring2 + 0.35, M.cont);   // Teil 2: das Handy klingelt erneut (Osterhase)
/* Beat und Jingle Bells (gemeinfrei) */
const MEL = [[[0, 76, 1], [1, 76, 1], [2, 76, 2]], [[0, 76, 1], [1, 76, 1], [2, 76, 2]], [[0, 76, 1], [1, 79, 1], [2, 72, 1.5], [3.5, 74, 0.5]], [[0, 76, 4]],
  [[0, 77, 1], [1, 77, 1], [2, 77, 1.5], [3.5, 77, 0.5]], [[0, 77, 1], [1, 76, 1], [2, 76, 1], [3, 76, 0.5], [3.5, 76, 0.5]], [[0, 79, 1], [1, 79, 1], [2, 77, 1], [3, 74, 1]], [[0, 72, 4]]];
const ROOT = [36, 36, 36, 36, 41, 36, 43, 36], CH = { 36: [60, 64, 67], 41: [60, 65, 69], 43: [59, 62, 67] };
const stopAt = M.stamp - beat;   // kurzer Stopp vor dem Stempel
const beatEnd = M.ring2 || M.end;
for (let b = 0, t0 = M.drop; t0 < beatEnd - 1e-6; b++, t0 += BAR) {
  const r = ROOT[b % 8]; pad(t0, CH[r], BAR * 0.95, 1);
  for (const [q, m, l] of MEL[b % 8]) if (t0 + q * beat < stopAt || t0 + q * beat >= M.stamp) glock(t0 + q * beat, m + 12, 0.9);
  if (t0 + BAR <= stopAt + 1e-6 || t0 >= M.stamp - 1e-6) {
    kick(t0); k808(t0, r - 12, beat * 1.6); kick(t0 + 2.5 * beat, 0.8); k808(t0 + 2.5 * beat, r - 12, beat * 1.2, b % 2 ? r - 5 : null);
    clap(t0 + 2 * beat); for (let i = 0; i < 16; i++) { if (i === 14 && b % 2) { for (let k = 0; k < 6; k++) hat(t0 + i * step + k * step / 3, 0.5 + k * 0.08); i++; continue; } hat(t0 + i * step, i % 2 ? 0.5 : 0.8); }
    for (let i = 0; i < 8; i++) sleigh(t0 + i * beat / 2, i % 2 ? 0.5 : 0.9);
  } else { for (let i = 0; i < 8 && t0 + i * beat / 2 < stopAt; i++) { hat(t0 + i * beat / 2, 0.7); sleigh(t0 + i * beat / 2, 0.8); } }
}
kick(M.drop, 1.2); crash(M.drop, 0.9); k808(M.stamp, 24, BAR, null, 1.2); kick(M.stamp, 1.3); clap(M.stamp, 1.2); crash(M.stamp, 1.2);
/* Schluss: Glockenspiel-Motiv, Schlittenglocken, letzter 808-Schlag */
{ const t0 = M.end; pad(t0, [60, 64, 67, 72], DUR - t0 - 0.8, 1.2); [76, 76, 76, 79, 72, 74, 76].forEach((m, i) => glock(t0 + 0.2 + i * beat * 0.5, m + 12, 0.8)); for (let i = 0; i < 10; i++) sleigh(t0 + i * beat / 2, 0.8 - i * 0.06); k808(t0, 24, BAR * 1.5, null, 0.9); crash(t0, 0.8); }
/* SFX */
const SX = {
  tick: (t0, p, g) => voice(t0, 0.03, (t) => Math.sin(TAU * 4000 * t) * Math.exp(-t * 400) * 0.3, [out(SFX, p, g)]),
  click: (t0, p, g) => voice(t0, 0.05, (t) => noise() * Math.exp(-t * 180) * 0.6 + Math.sin(TAU * 2400 * t) * Math.exp(-t * 300) * 0.4, [out(SFX, p, g)]),
  type: (t0, p, g) => { for (let i = 0; i < 4; i++) voice(t0 + i * 0.11, 0.03, (t) => noise() * Math.exp(-t * 300) * 0.25, [out(SFX, p, g)]); },
  recv: (t0, p, g) => voice(t0, 0.35, (t) => (Math.sin(TAU * 880 * t) * (t < 0.08 ? 1 : 0) + Math.sin(TAU * 1320 * t) * (t >= 0.08 ? 1 : 0)) * Math.exp(-t * 12) * 0.35, [out(SFX, p, g)]),
  send: (t0, p, g) => { const f = svf(); voice(t0 - 0.05, 0.25, (t) => { f.run(noise(), 2000 + 9000 * t, 1.2); return f.bp * Math.sin(Math.PI * t / 0.25) * 0.6 + Math.sin(TAU * (600 + 1200 * t) * t) * Math.exp(-t * 20) * 0.2; }, [out(SFX, p, g)]); },
  stamp: (t0, p, g) => { const f = svf(); voice(t0, 0.4, (t) => { f.run(noise(), 900, 0.8); return (Math.sin(TAU * (70 * Math.exp(-t * 12) + 45) * t) * 1.1 + f.bp * 0.8 * Math.exp(-t * 30)) * Math.exp(-t * 9); }, [out(SFX, p, g)]); },
  whoosh: (t0, p, g) => { const f = svf(); voice(t0, 0.5, (t) => { const w = Math.sin(Math.PI * Math.min(1, t / 0.5 * 1.2)); f.run(noise(), 600 + 3000 * t, 0.8); return f.bp * w * w * 0.9; }, [out(SFX, p, g)]); },
};
for (const c of TL.CUES) (SX[c.sfx] || SX.click)(c.t, c.pan || 0, 0.5);
/* Hall, Master */
function reverb(inL, inR, room, damp) { const sc = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const mk = (sp) => ({ c: combs.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0, f: 0 })), a: aps.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0 })) });
  const run = (x, ch) => { let y = 0; for (const c of ch.c) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x * 0.015 + c.f * room; c.i = (c.i + 1) % c.b.length; y += o; } for (const a of ch.a) { const o = a.b[a.i]; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = o - y; } return y; };
  const L = mk(0), R = mk(23), oL = new Float32Array(N), oR = new Float32Array(N); for (let i = 0; i < N; i++) { const x = inL[i] + inR[i]; oL[i] = run(x, L); oR[i] = run(x, R); } return [oL, oR]; }
const [rvL, rvR] = reverb(REV[0], REV[1], 0.8, 0.3), ML = new Float32Array(N), MR = new Float32Array(N); let hpL = 0, hpR = 0, xl = 0, xr = 0, pk = 0;
for (let i = 0; i < N; i++) { const L = MUS[0][i] + rvL[i] + DRY[0][i], R = MUS[1][i] + rvR[i] + DRY[1][i]; hpL = 0.9974 * (hpL + L - xl); xl = L; hpR = 0.9974 * (hpR + R - xr); xr = R; ML[i] = hpL; MR[i] = hpR; pk = Math.max(pk, Math.abs(hpL), Math.abs(hpR)); }
let pk2 = 0; for (let i = 0; i < N; i++) { ML[i] = ML[i] / pk + SFX[0][i] * 0.7; MR[i] = MR[i] / pk + SFX[1][i] * 0.7; pk2 = Math.max(pk2, Math.abs(ML[i]), Math.abs(MR[i])); }
const g = 1.15 / pk2, fade = Math.round(1.0 * SR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const fd = i > N - fade ? (N - i) / fade : 1; buf.writeInt16LE(Math.round(Math.tanh(ML[i] * g) * 0.89 * fd * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(MR[i] * g) * 0.89 * fd * 32767), 46 + i * 4); }
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (Jingle Bells Trap, ${DUR}s @ ${BPM} BPM, ${TL.CUES.length} sfx cues)`);
