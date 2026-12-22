// node scripts/music_silvester.mjs [--timeline templates/silvester/timeline.mjs] [--out out/music_silvester.wav]
// Silvester-Reel: Party-House in C-Dur (120 BPM) mit Comedy-Timing. Ticken zum Einstieg, Stopp beim Blindgänger mit traurigem
// Posaunen-„Wah-wah-wah-waaah“, Stille mit Grillen nach der Massen-Mail, Aufbau mit Trommelwirbel und Zischen, beim Volltreffer
// Drop mit „Auld Lang Syne“ (traditionell, gemeinfrei) als Blechbläser-Lead, Schlussakkord. Alles synthetisiert.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const argv = process.argv, sarg = (k, d) => { const i = argv.indexOf('--' + k); return i > 0 ? argv[i + 1] : d; };
const TL = await import(pathToFileURL(resolve(sarg('timeline', 'templates/silvester/timeline.mjs'))).href), OUT = sarg('out', 'out/music_silvester.wav');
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
function marimba(t0, m, g = 1) { const fq = mtof(m); voice(t0, 0.6, (t) => (Math.sin(TAU * fq * t) + 0.3 * Math.sin(TAU * fq * 4 * t) * Math.exp(-t * 30)) * Math.exp(-t * 7) * Math.min(1, t * 800) * g, [out(MUS, 0, 0.3), out(REV, 0, 0.08)]); }
// Countdown: Uhr tickt auf jedem Schlag, Wirbel und Zischen steigen, Pad auf G7
for (let i = 0; i < 10; i++) tock(T.cd + i * beat, i % 2 === 0);
pad(T.cd, CH.G7, T.night - T.cd - 0.1, 1.6); riser(T.cd + 2, T.night - T.cd - 2); for (let i = 0; i < 20; i++) { const u = i / 20, tt = T.cd + 2.5 + 2.5 * (1 - (1 - u) ** 1.7); snare(tt, 0.25 + 0.6 * u); }
for (let i = 0; i < 10; i++) kick(T.cd + i * beat, 0.35 + i * 0.05);
// Mitternacht: großer Schlag, dann Party-Groove; während „Same procedure …“ ohne Clap
kick(T.night, 1.4); crash(T.night, 1.2); [60, 64, 67, 72].forEach((m) => brass(T.night, m, beat * 1.5, 0.6));
grooveBar(T.night, 'C', T.night + BAR, 2); grooveBar(T.night + BAR, 'Am', T.night + 2 * BAR, 1); grooveBar(T.night + 2 * BAR, 'F', T.flop1, 2);
// Blindgänger: Stopp beim Umkippen, dann trauriges Posaunen-Wah-wah
[[55, 0.42], [54, 0.42], [53, 0.42], [52, 1.3]].reduce((t0, [m, l]) => { brass(t0, m - 12, l - 0.05, 1.1, 0); return t0 + l; }, T.flop1 + 0.5);
// Massen-Mail: Groove zurück, Knall, danach Stille mit Grillen
grooveBar(T.fuse2, 'C', T.fuse2 + BAR, 2); grooveBar(T.fuse2 + BAR, 'G', T.crick, 2); crash(T.bang2, 0.8);
// Volltreffer: Aufbau mit Wirbel und Zischen, dann Drop
riser(T.fuse3, T.bang3 - T.fuse3); for (let i = 0; i < 24; i++) { const u = i / 24, tt = T.fuse3 + (T.bang3 - T.fuse3) * (1 - (1 - u) ** 1.6); snare(tt, 0.35 + 0.65 * u); }
pad(T.fuse3, CH.G7, T.bang3 - T.fuse3 - 0.05, 1.1);
// Auld Lang Syne (traditionell): Auftakt + vier Takte, Akkorde C | G7 | C | F, darüber das große Finale
const MEL = [[[0, 72, 1.5], [1.5, 72, 0.5], [2, 72, 1], [3, 76, 1]], [[0, 74, 1.5], [1.5, 72, 0.5], [2, 74, 1], [3, 76, 0.5], [3.5, 74, 0.5]], [[0, 72, 1.5], [1.5, 72, 0.5], [2, 76, 1], [3, 79, 1]], [[0, 81, 3], [3, 81, 1]]];
const PROG = ['C', 'G7', 'C', 'F'], FIN = T.wax;
brass(T.bang3 - beat, 67, beat * 0.9, 1);
PROG.forEach((ch, b) => { const t0 = T.bang3 + b * BAR; grooveBar(t0, ch, FIN, 2); for (const [qq, m, l] of MEL[b]) { if (t0 + qq * beat < FIN) { brass(t0 + qq * beat, m, Math.min(l * beat * 0.92, FIN - (t0 + qq * beat) - 0.02), 1); glock(t0 + qq * beat, m + 12, 0.5); } } pad(t0, CH[ch], BAR * 0.95, 0.8); });
kick(T.bang3, 1.3); crash(T.bang3, 1.2); crash(T.finale, 0.8);
// Schlussakkord, dann ruhig fürs Wachsgießen; der Hörer klingelt (Marimba-Klingelton), letzter Glockenspiel-Funke
{ const t0 = FIN; kick(t0, 1.2); crash(t0, 1); [60, 64, 67, 72].forEach((m) => brass(t0, m, 1.4, 0.55)); bass(t0, 36, 1.4, 1); pad(t0 + 0.6, [60, 64, 67, 72], DUR - t0 - 1.4, 1.2); }
for (let t0 = T.deut; t0 < DUR - 1.2; t0 += beat * 2) [76, 79, 84, 79, 83, 81].forEach((m, i) => marimba(t0 + i * step * 1.33, m, 0.9));
[72, 76, 79, 84, 88].forEach((m, i) => glock(DUR - 1.6 + i * beat * 0.25, m, 0.6));
/* Geräusche */
const SX = {
  fuse: (t0, p, g, len = 1) => { const f = svf(); voice(t0, len, (t) => { f.run(noise(), 4800, 1.1); const cr = rnd() < 0.004 ? 3 : 1; return f.bp * (0.5 + 0.5 * Math.sin(t * 90) ** 2) * cr * Math.min(1, t * 20) * Math.min(1, (len - t) * 10); }, [out(SFX, p, g * 0.6)]); },
  weak: (t0, p, g) => { voice(t0, 0.8, (t) => Math.sin(TAU * (700 + 500 * t + 60 * Math.sin(t * 30)) * t) * Math.exp(-t * 2.5) * Math.min(1, t * 30) * (t < 0.65 ? 1 : (0.8 - t) / 0.15) * 0.35, [out(SFX, p, g)]); const f = svf(); voice(t0 + 0.8, 0.35, (t) => { f.run(noise(), 1500, 0.8); return f.bp * Math.exp(-t * 9) * 0.8; }, [out(SFX, p, g)]); },
  whistle: (t0, p, g, len = 1) => { let ph = 0; const f = svf(); voice(t0, len, (t) => { const u = t / len; ph += TAU * (650 + 2300 * u * u) / SR; f.run(noise(), 2500 + 3000 * u, 2); return (Math.sin(ph) * 0.45 + f.bp * 0.4) * Math.min(1, t * 15) * (0.4 + 0.6 * u); }, [out(SFX, p, g)]); },
  bang: (t0, p, g, big = 1) => { const f = svf(); let ph = 0; voice(t0, 1.8 * big, (t) => { f.run(noise(), 1800 * Math.exp(-t * 2) + 300, 0.7); ph += TAU * (55 + 60 * Math.exp(-t * 20)) / SR; return (f.lp * 1.4 * Math.exp(-t * 3.5 / big) + Math.sin(ph) * Math.exp(-t * 6 / big) * 0.9) * Math.min(1, t * 2000); }, [out(SFX, p, g), out(REV, 0, 0.3 * g)]); },
  bigbang: (t0, p, g) => SX.bang(t0, p, g * 1.2, 1.7),
  crackle: (t0, p, g) => { for (let k = 0; k < 9; k++) { const o = rnd() * 0.35; voice(t0 + o, 0.02, (t) => noise() * Math.exp(-t * 400), [out(SFX, p + (rnd() - 0.5) * 0.4, g * 0.5), out(REV, 0, 0.05)]); } },
  paper: (t0, p, g) => { const f = svf(); voice(t0, 0.22, (t) => { f.run(noise(), 3500, 0.6); return f.bp * Math.sin(Math.PI * t / 0.22) * (0.6 + 0.4 * Math.sin(t * 120)) * 0.5; }, [out(SFX, p, g)]); },
  cricket: (t0, p, g) => { for (let k = 0; k < 3; k++) voice(t0 + k * 0.16, 0.1, (t) => Math.sin(TAU * 4600 * t) * (0.5 + 0.5 * Math.sin(TAU * 45 * t)) * Math.sin(Math.PI * t / 0.1) * 0.35, [out(SFX, p, g), out(REV, 0, 0.05)]); },
  thud: (t0, p, g) => { let ph = 0; voice(t0, 0.3, (t) => { ph += TAU * (90 * Math.exp(-t * 8) + 40) / SR; return Math.sin(ph) * Math.exp(-t * 14) * 0.9 + noise() * Math.exp(-t * 60) * 0.3; }, [out(SFX, p, g)]); },
  launch: (t0, p, g, len = 0.5) => { let ph = 0; voice(t0, len, (t) => { const u = t / len; ph += TAU * (900 + 1800 * u) / SR; return Math.sin(ph) * 0.18 * Math.min(1, t * 20) * (0.5 + 0.5 * u); }, [out(SFX, p, g)]); },
  burst: (t0, p, g) => SX.bang(t0, p, g * 0.55, 0.8),
  pour: (t0, p, g) => { const f = svf(); voice(t0, 0.35, (t) => { f.run(noise(), 1200, 2); return f.bp * Math.sin(Math.PI * t / 0.35) * 0.4; }, [out(SFX, p, g)]); },
  splash: (t0, p, g) => { let ph = 0; const f = svf(); voice(t0, 0.5, (t) => { ph += TAU * (260 + 700 * Math.exp(-t * 14)) / SR; f.run(noise(), 2500, 0.8); return Math.sin(ph) * Math.exp(-t * 12) * 0.6 + f.bp * Math.exp(-t * 9) * 0.5; }, [out(SFX, p, g), out(REV, 0, 0.12)]); },
  boing: (t0, p, g) => { let ph = 0; voice(t0, 0.6, (t) => { ph += TAU * (180 + 120 * Math.sin(t * 40) * Math.exp(-t * 5) + 200 * t) / SR; return Math.sin(ph) * Math.exp(-t * 4) * 0.5; }, [out(SFX, p, g)]); },
  plopp: (t0, p, g) => { let ph = 0; voice(t0, 0.18, (t) => { ph += TAU * (500 * Math.exp(-t * 18) + 140) / SR; return Math.sin(ph) * Math.exp(-t * 22) * 0.8 + noise() * Math.exp(-t * 200) * 0.3; }, [out(SFX, p, g), out(REV, 0, 0.1)]); },
};
for (const c of TL.CUES) SX[c.sfx](c.t, c.pan || 0, 0.6, c.len);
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
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (Silvester Party-House + Auld Lang Syne, ${DUR}s @ ${BPM} BPM, ${TL.CUES.length} sfx cues)`);
