// node scripts/music_nbt.mjs [--timeline templates/next-big-thing/timeline.mjs] [--out out/music_nbt.wav]
// „The Next Big Thing“: Silvester-Hymne über „Auld Lang Syne“ (traditionell, gemeinfrei), 120 BPM, F-Dur. Mitternachtsglocken im Intro, Uhr und Spieluhr,
// Strophe als Party-Beat zu den Themen, Sektkorken in der Stille, Kehrvers mit Bläsern und Chor ab dem Drop, Schlusszeile mit Glocken. Alles synthetisiert.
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
function kick(t0, g = 1) { let ph = 0; voice(t0, 0.32, (t) => { ph += TAU * (48 + 130 * Math.exp(-t * 32)) / SR; return Math.tanh(Math.sin(ph) * Math.exp(-t * 11) * 1.4) * g; }, [out(DRY, 0, 0.52)]); }
function clap(t0, g = 1) { const f = svf(); voice(t0, 0.3, (t) => { let e = 0; for (const o of [0, 0.011, 0.022]) if (t >= o && t < o + 0.01) e += Math.exp(-(t - o) * 240); if (t >= 0.022) e += Math.exp(-(t - 0.022) * 18); f.run(noise() * e, 1400, 1.2); return f.bp * 1.6 * g; }, [out(DRY, 0, 0.38), out(REV, 0, 0.16 * g)]); }
function hat(t0, v, open = false) { const f = svf(); voice(t0, open ? 0.22 : 0.05, (t) => { f.run(noise(), 9500, 0.7); return f.hp * Math.exp(-t * (open ? 14 : 80)) * v; }, [out(DRY, 0.25, 0.2)]); }
function snare(t0, g = 1) { const f = svf(); voice(t0, 0.18, (t) => { f.run(noise(), 3200, 0.9); return (f.bp * 1.3 + Math.sin(TAU * 190 * t) * 0.5 * Math.exp(-t * 40)) * Math.exp(-t * 20) * g; }, [out(DRY, -0.1, 0.32), out(REV, 0, 0.1 * g)]); }
function bass(t0, m, len, g = 1) { let p = 0; const fq = mtof(m), f = svf(); voice(t0, len + 0.02, (t) => { p += fq / SR; p -= Math.floor(p); f.run((2 * p - 1) * 0.8 + Math.sin(TAU * p) * 0.6, 300 + 1100 * Math.exp(-t * 18), 1.1); return Math.tanh(f.lp * 1.2) * Math.min(1, t * 500) * (t > len ? Math.max(0, 1 - (t - len) / 0.02) : 1) * g; }, [out(DRY, 0, 0.36)]); }
function stab(t0, notes, len, g = 1) { notes.forEach((m, j) => [-9, 9].forEach((cc, k) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len + 0.15, (t) => { p += fq / SR; p -= Math.floor(p); f.run(2 * p - 1, 900 + 3200 * Math.exp(-t * 14), 0.9); return f.lp * Math.min(1, t * 300) * (t > len ? Math.max(0, 1 - (t - len) / 0.15) : 1) * g; }, [out(MUS, k ? 0.45 : -0.45, 0.06), out(REV, 0, 0.03)]); })); }
function pad(t0, notes, len, g = 1) { notes.forEach((m) => [-7, 7].forEach((cc, j) => { let p = rnd(); const fq = mtof(m) * 2 ** (cc / 1200), f = svf(); voice(t0, len + 0.6, (t) => { p += fq / SR; p -= Math.floor(p); f.run(2 * p - 1, 1000, 0.7); return f.lp * Math.min(1, t / 0.4) * (t > len ? Math.max(0, 1 - (t - len) / 0.6) : 1) * g; }, [out(MUS, j ? 0.6 : -0.6, 0.028), out(REV, 0, 0.03)]); })); }
// Blech: drei leicht verstimmte Sägezähne, Filter öffnet mit dem Ansatz, etwas Vibrato
function brass(t0, m, len, g = 1, gl = 0) { const fq = mtof(m); [-6, 0, 6].forEach((cc, k) => { let p = rnd(); const f = svf(); voice(t0, len + 0.12, (t) => { const vib = 1 + 0.004 * Math.sin(TAU * 5.5 * t) * clamp((t - 0.15) * 4), bend = gl ? 2 ** (gl * clamp(t / len) / 12) : 1; p += fq * 2 ** (cc / 1200) * vib * bend / SR; p -= Math.floor(p);
  const env = Math.min(1, t / 0.03) * (t > len ? Math.max(0, 1 - (t - len) / 0.12) : 1); f.run(2 * p - 1, 700 + 2600 * Math.min(1, t * 12) * (0.75 + 0.25 * Math.exp(-t * 3)), 0.9); return f.lp * env * g; }, [out(MUS, (k - 1) * 0.25, 0.11), out(REV, 0, 0.06)]); }); }
function glock(t0, m, g = 1) { const fq = mtof(m); voice(t0, 1.5, (t) => (Math.sin(TAU * fq * t) + 0.35 * Math.sin(TAU * fq * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.6) * Math.min(1, t * 900) * g, [out(MUS, 0.15, 0.17), out(REV, 0, 0.12)]); }
function crash(t0, g = 1) { const f = svf(); voice(t0, 2.4, (t) => { f.run(noise(), 5200, 0.6); return f.hp * Math.exp(-t * 1.8) * Math.min(1, t * 600); }, [out(DRY, 0.3, 0.17 * g), out(REV, -0.3, 0.1 * g)]); }
function tock(t0, hi) { voice(t0, 0.06, (t) => (Math.sin(TAU * (hi ? 1900 : 1400) * t) * 0.7 + noise() * 0.3) * Math.exp(-t * 90), [out(DRY, hi ? 0.3 : -0.3, 0.22)]); }
function riser(t0, len) { const f = svf(); voice(t0, len, (t) => { const u = t / len; f.run(noise(), 400 + 7000 * u * u, 1.6); return f.bp * u * u * 0.9; }, [out(DRY, 0, 0.3), out(REV, 0, 0.12)]); }
/* Epischer Trailer-Score: Taiko, Braams, Streicher-Ostinato, Chor, Shepard-Riser, Bläser-Hymne. D-Moll → F-Dur beim Drop. */
const saw2 = (fq) => { let p = rnd(); return () => { p += fq / SR; p -= Math.floor(p); return 2 * p - 1; }; };
function taiko(t0, g = 1, f0 = 62) { let ph = 0; voice(t0, 1.4, (t) => { ph += TAU * (f0 * (1 + 0.6 * Math.exp(-t * 30))) / SR; return Math.sin(ph) * Math.exp(-t * 4.5) * 1.1 + noise() * Math.exp(-t * 45) * 0.5; }, [out(DRY, (rnd() - 0.5) * 0.4, g * 0.8), out(REV, 0, g * 0.35)]); }
function boom(t0, g = 1) { let ph = 0; voice(t0, 3, (t) => { ph += TAU * (28 + 60 * Math.exp(-t * 7)) / SR; return Math.sin(ph) * Math.exp(-t * 1.6); }, [out(DRY, 0, g * 0.55)]);
  const f = svf(); voice(t0, 2, (t) => { f.run(noise(), 1400, 0.7); return f.lp * Math.exp(-t * 3) * 1.3; }, [out(DRY, 0, g * 0.4), out(REV, 0, g * 0.5)]); }
function braam(t0, notes, len, g = 1, open = 1) { notes.forEach((m) => [-14, -5, 5, 14].forEach((cc, k) => { const o1 = saw2(mtof(m) * 2 ** (cc / 1200)), f = svf();
  voice(t0, len, (t) => { const env = Math.min(1, t * 25) * Math.exp(-t * 0.9) * (t > len - 0.3 ? (len - t) / 0.3 : 1); f.run(o1(), 180 + 1800 * open * Math.exp(-t * 1.8), 1.6); return Math.tanh(f.lp * 1.6) * env * 0.26; }, [out(MUS, k % 2 ? 0.5 : -0.5, g), out(REV, 0, g * 0.35)]); })); }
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
function kickB(t0, g0 = 1) { const g = g0 * 0.5; kick(t0, g); let ph = 0; voice(t0, 0.55, (t) => { ph += TAU * (46 + 90 * Math.exp(-t * 22)) / SR; return Math.tanh(Math.sin(ph) * 1.4) * Math.exp(-t * 7) * 0.9; }, [out(DRY, 0, g * 0.55)]);
  const f = svf(); voice(t0, 0.012, (t) => { f.run(noise(), 5000, 0.7); return f.hp * (1 - t / 0.012); }, [out(DRY, 0, g * 0.5)]); duck(t0); }
function sub808(t0, m, len, g = 1) { let ph = 0; const fq = mtof(m); voice(t0, len, (t) => { ph += TAU * fq * (1 + 0.5 * Math.exp(-t * 40)) / SR; const e = Math.min(1, t * 300) * (t > len - 0.04 ? (len - t) / 0.04 : 1) * (0.6 + 0.4 * Math.exp(-t * 3)); return Math.tanh(Math.sin(ph) * 1.3) * e * 0.7; }, [out(DRY, 0, g * 0.7)]); }
function roll(t0, t1, g = 1) { let tt = t0; while (tt < t1 - 0.01) { const u = (tt - t0) / (t1 - t0); snare(tt, g * (0.35 + 0.65 * u)); tt += u < 0.5 ? step : step / 2; } }

/* Neue Instrumente: Kirchenglocke (unharmonische Teiltöne, Mitternachtsschläge), Zupfklavier, Sektkorken mit Prickeln, Shaker */
function bell(t0, m, g = 1, len = 3.5) { const f0 = mtof(m), P = [[0.5, 0.5, 0.8], [1, 1, 1.4], [1.19, 0.55, 1.8], [1.5, 0.4, 2.2], [2, 0.45, 2.6], [2.52, 0.25, 3.4], [3.01, 0.2, 4], [4.17, 0.12, 5]];
  voice(t0, len, (t) => { let y = 0; for (const [r, a, d] of P) y += Math.sin(TAU * f0 * r * t) * a * Math.exp(-t * d); return y * 0.32 * Math.min(1, t * 2000); }, [out(MUS, 0, g * 0.5), out(REV, 0, g * 0.35)]); }
function pluck(t0, m, len, g = 1, pan = 0) { let p = rnd(); const fq = mtof(m), f = svf(); voice(t0, len + 0.05, (t) => { p += fq / SR; p -= Math.floor(p); f.run((2 * p - 1) * 0.7 + Math.sin(TAU * p) * 0.5, 600 + 4000 * Math.exp(-t * 16), 0.8); return f.lp * Math.exp(-t * 5) * Math.min(1, t * 900) * (t > len ? Math.max(0, 1 - (t - len) / 0.05) : 1) * g; }, [out(MUS, pan, 0.2), out(REV, 0, 0.06)]); }
function cork(t0, g = 1) { const f = svf(); voice(t0, 0.06, (t) => { f.run(noise(), 1800, 2); return (f.bp * 2 + Math.sin(TAU * 420 * t) * Math.exp(-t * 80)) * Math.exp(-t * 60); }, [out(SFX, 0.2, g * 0.9), out(REV, 0, g * 0.2)]);
  for (let k = 0; k < 60; k++) { const tc = t0 + 0.05 + Math.pow(rnd(), 1.4) * 0.45, f2 = svf(), fc = 5000 + rnd() * 6000; voice(tc, 0.012, (t) => { f2.run(noise(), fc, 3); return f2.bp * (1 - t / 0.012); }, [out(SFX, (rnd() - 0.5) * 0.8, g * 0.18 * (1 - (tc - t0) / 0.6))]); } }
function shaker(t0, g = 1) { const f = svf(); voice(t0, 0.07, (t) => { f.run(noise(), 7000, 0.8); return f.bp * Math.sin(Math.PI * t / 0.07) * g; }, [out(DRY, 0.35, 0.12)]); }
// Melodie: [Schlag ab Bezugszeit, MIDI-Note, Länge in Schlägen]
const play = (t0, mel, fn) => mel.forEach(([b, m, l]) => fn(t0 + b * beat, m, l * beat));
const CH = { F: [53, 57, 60, 65], C: [48, 52, 55, 60], Bb: [46, 50, 53, 58], Dm: [50, 53, 57, 62] }, RT = { F: 41, C: 36, Bb: 34, Dm: 38 };
// „Auld Lang Syne“ (traditionell, gemeinfrei), F-Dur. Strophe über die Themen, Kehrvers ab dem Drop, Schlusszeile auf „Guten Rutsch!“
const VERSE = [[-1, 60, 1], [0, 65, 1.5], [1.5, 65, 0.5], [2, 65, 1], [3, 69, 1], [4, 67, 1.5], [5.5, 65, 0.5], [6, 67, 1], [7, 69, 0.5], [7.5, 67, 0.5], [8, 65, 1.5], [9.5, 65, 0.5], [10, 69, 1], [11, 72, 1], [12, 74, 3], [15, 74, 1],
  [16, 72, 1.5], [17.5, 69, 0.5], [18, 69, 1], [19, 65, 1], [20, 67, 1]];
const CHORUS = [[0, 65, 1.5], [1.5, 64, 0.5], [2, 65, 1], [3, 69, 1], [4, 67, 1.5], [5.5, 65, 0.5], [6, 67, 1], [7, 69, 1], [8, 65, 1.5], [9.5, 65, 0.5], [10, 69, 1], [11, 72, 1], [12, 74, 3], [15, 69, 1]],
  LAST = [[16, 65, 1.5], [17.5, 62, 0.5], [18, 62, 1], [19, 60, 1]];   // Takt 5 = Schlusszeile, Auflösung auf F einen Schlag nach der Schlusskarte
const STOP = () => false, FIN = T.drop + 10 * BAR / 2;   // Beat läuft ohne Pause durch; Schlussakkord auf dem Taktanfang nach der Schlusszeile

/* Einstieg: „2026“ schlägt mit Pauke ein, die Uhr tickt, auf dem Glockenschlag rollt die Zahl auf 2027 */
taiko(T.open, 0.5, 60); for (let i = 0; i < 4; i++) tock(T.open + 0.1 + i * 0.25, i % 2 === 0); riser(T.open + 0.3, T.roll - T.open - 0.3);
bell(T.roll, 53, 0.9, 2.2); taiko(T.roll, 0.45, 55); crash(T.roll, 0.5); [77, 81, 84, 89].forEach((m, i) => glock(T.roll + 0.05 + i * 0.06, m, 0.35)); tock(T.roll + 0.5, true);
/* Intro: vier Mitternachtsglocken auf THE / NEXT / BIG / THING, die letzte tief mit Pauke und Becken */
T.intro.forEach((ti, i) => { bell(ti, [72, 69, 65, 53][i], i === 3 ? 0.8 : 0.55); taiko(ti, 0.3 + i * 0.05, 58); if (i === 3) { boom(ti, 0.3); crash(ti, 0.5); pad(ti, CH.F, 1.4, 0.8); } });
/* „kommt 2027.“: Uhr tickt, Spieluhr deutet die Melodie an */
for (let i = 0; i < 6; i++) tock(T.kommt + i * beat, i % 2 === 0); [[0, 77], [0.5, 81], [1, 84], [1.5, 81], [2, 77]].forEach(([b, m]) => glock(T.kommt + b * beat, m, 0.35)); riser(T.kommt + 0.4, T.topics - T.kommt - 0.4);
/* Strophe über die 16 Themen: Party-Beat, Zupfklavier auf den Offbeats, Glocke und Pluck spielen die Melodie */
play(T.topics, VERSE.filter(([b]) => b < 16), (t, m, l) => { glock(t, m + 12, 0.75); pluck(t, m + 12, l * 0.9, 1.5, 0.1); pluck(t, m, l * 0.9, 0.8, -0.1); });
const VC = ['F', 'C', 'F', 'Bb'];
for (let b = 0; b < 4; b++) { const t0 = T.topics + b * BAR, ch = VC[b];
  for (let k = 0; k < 8; k++) { const tt = t0 + k * beat / 2; bass(tt, RT[ch] + (k % 2 ? 12 : 0), beat / 2 * 0.8, 0.7); if (k % 2) CH[ch].slice(1).forEach((m, j) => pluck(tt, m + 12, beat * 0.35, 0.55, (j - 1) * 0.4)); }
  for (let k = 0; k < 4; k++) { const tb = t0 + k * beat; kickB(tb, 0.9); if (k % 2) { clap(tb, 0.9); snare(tb, 0.6); } hat(tb + beat / 2, 0.45); } for (let s = 0; s < 16; s++) shaker(t0 + s * step, s % 2 ? 0.6 : 1);
  pad(t0, CH[ch], BAR * 0.95, 0.6); if (b === 0) crash(t0, 0.6); }
TL.TXT.topics.forEach((_, i) => swish(T.topics + i * T.step, 0.6));
/* Rückblende und „2027 wird groß …“: dieselbe Melodie und derselbe Beat laufen weiter (Strophe Takt 5/6 über F und C), Snare-Wirbel baut auf; dann Stille mit Sektkorken */
play(T.topics, VERSE.filter(([b]) => b >= 16), (t, m, l) => { glock(t, m + 12, 0.8); pluck(t, m + 12, l * 0.9, 1.6, 0.1); pluck(t, m, l * 0.9, 0.9, -0.1); });
[[T.flash, 'F', 4], [T.flash + 4 * beat, 'C', 1]].forEach(([t0, ch, nb]) => { pad(t0, CH[ch], nb * beat * 0.95, 0.7);
  for (let k = 0; k < nb * 2; k++) { const tt = t0 + k * beat / 2; bass(tt, RT[ch] + (k % 2 ? 12 : 0), beat / 2 * 0.8, 0.75); if (k % 2) CH[ch].slice(1).forEach((m, j) => pluck(tt, m + 12, beat * 0.35, 0.6, (j - 1) * 0.4)); }
  for (let k = 0; k < nb; k++) { const tb = t0 + k * beat; kickB(tb, 0.95); if (k % 2) clap(tb, 0.9); hat(tb + beat / 2, 0.5); for (let q = 0; q < 4; q++) shaker(tb + q * step, q % 2 ? 0.6 : 1); } });
crash(T.flash, 0.5); roll(T.ask + 0.5, T.silence, 0.5); riser(T.ask, T.silence - T.ask);
const NW = TL.TXT.ask.flat().length; for (let i = 0; i < NW; i++) tock(T.ask + i * T.wstep, true);
cork(T.silence, 0.35); glock(T.silence, 72, 0.8); pluck(T.silence, 72, beat * 0.9, 1.6, 0.1);   // Auftakt „For …“ im selben Klang
/* Drop bis Schluss: Kehrvers im selben Klang und Beat wie die Strophe, nur etwas voller (Becken, Klatschen, mehr Zupfakkorde). Keine neuen Klangfarben. */
const DC = [[T.drop, 'F'], [T.drop + BAR, 'C'], [T.drop + 2 * BAR, 'F'], [T.drop + 3 * BAR, 'Bb'], [T.drop + 4 * BAR, 'F'], [T.drop + 4 * BAR + 2 * beat, 'C']];
crash(T.drop, 0.8);
const LEAD = (t, m, l) => { glock(t, m + 12, 0.8); pluck(t, m + 12, l * 0.9, 1.6, 0.1); pluck(t, m, l * 0.9, 0.9, -0.1); };
play(T.drop, CHORUS, LEAD); play(T.drop, LAST, LEAD);
DC.forEach(([t0, ch], k) => { const t1 = k + 1 < DC.length ? DC[k + 1][0] : FIN; pad(t0, CH[ch], (t1 - t0) * 0.95, 0.7);
  for (let tt = t0; tt < t1 - 1e-6; tt += beat / 2) { if (STOP(tt)) continue; const off = Math.round((tt - T.drop) / (beat / 2)) % 2; bass(tt, RT[ch] + (off ? 12 : 0), beat / 2 * 0.8, 0.8); if (off) CH[ch].slice(1).forEach((m, j) => pluck(tt, m + 12, beat * 0.35, 0.65, (j - 1) * 0.4)); } });
for (let tb = T.drop; tb < FIN - 1e-6; tb += beat) { if (STOP(tb)) continue; const k = Math.round((tb - T.drop) / beat); kickB(tb, 1); if (k % 2) { clap(tb, 1); snare(tb, 0.6); } hat(tb + beat / 2, 0.55); for (let q = 0; q < 4; q++) shaker(tb + q * step, q % 2 ? 0.6 : 1);
  if (k % 8 === 0 && k) crash(tb, 0.45); }
/* Messen und Zähler: nur Holz-Ticks und Glockenspiel, dieselbe Klangfarbe wie die Melodie */
TL.MESSEN.forEach((m, k) => { const tk = T.messen + k * T.mstep; tock(tk, k % 2 === 0); if (m[3]) [77, 81].forEach((n) => glock(tk, n, 0.4)); }); [77, 81, 84, 89].forEach((n, i) => glock(T.mhl + i * 0.04, n, 0.4)); crash(T.mhl, 0.45);   // ISH
for (let k = 1; k <= 34; k++) { const tt = T.jahre + 0.05 + 0.55 * (1 - Math.cbrt(1 - k / 34)); if (k % 2 === 0 || k > 28) tock(tt, k > 30); }
crash(T.flip, 0.8); [74, 77, 82, 86].forEach((m, i) => glock(T.flip + i * 0.04, m, 0.45)); 
/* Schluss: „… auld lang syne“ löst auf F-Dur auf, im selben Klang ausklingend */
{ const t0 = FIN; kickB(t0, 1); crash(t0, 0.8); pad(t0, CH.F, DUR - t0 - 0.2, 0.9); bass(t0, 29, 2.4, 0.9); LEAD(t0, 65, 6);
  CH.F.forEach((m, j) => pluck(t0, m + 12, 2.5, 0.8, (j - 1.5) * 0.3)); for (let i = 0; i < 10; i++) glock(t0 + 0.5 + i * 0.2, [84, 89, 93, 96, 93, 89, 84, 89, 93, 101][i], 0.25); }
/* Hall, Master */
function reverb(inL, inR, room, damp) { const sc = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225];
  const mk = (sp) => ({ c: combs.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0, f: 0 })), a: aps.map((d) => ({ b: new Float32Array(Math.round((d + sp) * sc)), i: 0 })) });
  const run = (x, ch) => { let y = 0; for (const c of ch.c) { const o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = x * 0.015 + c.f * room; c.i = (c.i + 1) % c.b.length; y += o; } for (const a of ch.a) { const o = a.b[a.i]; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.b.length; y = o - y; } return y; };
  const L = mk(0), R = mk(23), oL = new Float32Array(N), oR = new Float32Array(N); for (let i = 0; i < N; i++) { const x = inL[i] + inR[i]; oL[i] = run(x, L); oR[i] = run(x, R); } return [oL, oR]; }
const [rvL, rvR] = reverb(REV[0], REV[1], 0.84, 0.3), ML = new Float32Array(N), MR = new Float32Array(N); let hpL = 0, hpR = 0, xl = 0, xr = 0, pk = 0;
for (let i = 0; i < N; i++) { const L = (MUS[0][i] + rvL[i]) * SCH[i] + DRY[0][i] * 1.25, R = (MUS[1][i] + rvR[i]) * SCH[i] + DRY[1][i] * 1.25; hpL = 0.9974 * (hpL + L - xl); xl = L; hpR = 0.9974 * (hpR + R - xr); xr = R; ML[i] = hpL; MR[i] = hpR; pk = Math.max(pk, Math.abs(hpL), Math.abs(hpR)); }
let pk2 = 0; for (let i = 0; i < N; i++) { ML[i] = ML[i] / pk + SFX[0][i] * 0.8; MR[i] = MR[i] / pk + SFX[1][i] * 0.8; pk2 = Math.max(pk2, Math.abs(ML[i]), Math.abs(MR[i])); }
// sauberer Spitzenbegrenzer mit 5 ms Vorausschau (keine Sättigung): Bedarf je Sample, Minimum über das Vorausschaufenster, geglättet, langsame Freigabe
// Pegel nach dem Effektivwert des Kehrverses (Ziel ca. −14 LUFS), der Begrenzer fängt nur die Spitzen ab
let ss = 0, nn = 0; for (let i = Math.round(T.drop * SR); i < Math.round(T.end * SR); i++) { ss += ML[i] * ML[i] + MR[i] * MR[i]; nn += 2; }
const DRIVE = 0.17 / Math.sqrt(ss / nn), CEIL = 0.6, LA = Math.round(0.005 * SR), need = new Float32Array(N), gm = new Float32Array(N);
for (let i = 0; i < N; i++) { const a = Math.max(Math.abs(ML[i]), Math.abs(MR[i])) * DRIVE; need[i] = a > CEIL ? CEIL / a : 1; }
{ const dq = []; for (let i = N - 1; i >= 0; i--) { while (dq.length && need[dq[dq.length - 1]] >= need[i]) dq.pop(); dq.push(i); while (dq[0] > i + LA) dq.shift(); gm[i] = need[dq[0]]; } }
let env = 1, acc = 0; const rel = 1 - Math.exp(-1 / (0.05 * SR)), box = new Float32Array(N); for (let i = 0; i < N; i++) { acc += gm[i] - (i >= LA ? gm[i - LA] : 1); box[i] = 1 + acc / LA; }
const fade = Math.round(1.0 * SR), buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const gt = box[i]; env = gt < env ? gt : env + (gt - env) * rel; const k = DRIVE * env * (i > N - fade ? (N - i) / fade : 1), cl = (x) => Math.max(-1, Math.min(1, x));
  buf.writeInt16LE(Math.round(cl(ML[i] * k) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(cl(MR[i] * k) * 32767), 46 + i * 4); }
{ let mg = 1, sg = 0; for (let i = 0; i < N; i++) { mg = Math.min(mg, box[i]); sg += box[i]; } { const row = []; for (let s0 = 0; s0 < DUR; s0 += 0.5) { let m2 = 1; for (let i = Math.round(s0 * SR); i < Math.min(N, Math.round((s0 + 0.5) * SR)); i++) m2 = Math.min(m2, box[i]); row.push((-20 * Math.log10(m2)).toFixed(0)); } console.log(row.join(" ")); } console.log(`Begrenzer: max. ${(-20 * Math.log10(mg)).toFixed(1)} dB, Mittel ${(-20 * Math.log10(sg / N)).toFixed(2)} dB`); }
writeFileSync(OUT, buf); console.log(`wrote ${OUT} (The Next Big Thing: Silvester-Hymne über „Auld Lang Syne“, ${DUR}s @ ${BPM} BPM)`);
