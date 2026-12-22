// Silvester-Reel in der VP-CI: drei Raketen in Sektflaschen – „Stellenanzeige“ (Blindgänger, trauriges Posaunen-Wah-wah),
// „Massen-Mail“ (Knall, Umschläge regnen, Grillen zirpen), „Echte Direktansprache“ (Volltreffer: Dreiecke formen 2027).
// Schluss „Guten Rutsch!“, dann zündet die Stellenanzeige doch noch – als Spätzünder. 120 BPM, 27 s, 9:16 und 4:5.
export const BPM = 120, DUR = 27;
const q = (n) => n * 60 / BPM;
export const T = {
  hook: 0.3,
  fuse1: q(8), lift1: q(10), flop1: q(11.6), cap1: q(12.8),
  fuse2: q(18), lift2: q(19.2), bang2: q(21), cap2: q(21.6), crick: q(24),
  fuse3: q(28), lift3: q(29.2), bang3: q(31), cap3: q(32), form: q(33.2),
  end: q(40), late: q(47), latePop: q(48.6), fin: q(49), out: DUR,
};
export const TXT = {
  eyebrow: 'SILVESTER 2026',
  hook: ['Drei Raketen für 2027', 'Mal sehen, welche zündet …'],
  cap1: ['Stellenanzeige: Blindgänger', 'Passende Bewerbungen: 0'],
  cap2: ['Massen-Mail: Viel Knall', 'Antworten: *zirp* *zirp*'],
  cap3: ['Direktansprache: Volltreffer', 'Gezielt gezündet – persönlich am Telefon'],
  end: ['Guten Rutsch!', 'Auf ein Jahr mit den Richtigen an Bord'],
  late: 'Spätzünder', web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
  labels: ['Stellenanzeige', 'Massen-Mail', 'Echte Direktansprache'],
};
// Musik (scripts/music_silvester.mjs) liest T direkt; Geräusche als Cues
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.fuse1, sfx: 'fuse', len: T.lift1 - T.fuse1, pan: -0.4 }, { t: T.lift1, sfx: 'weak', pan: -0.4 }, { t: T.flop1 + 0.45, sfx: 'thud', pan: -0.4 },
  { t: T.fuse2, sfx: 'fuse', len: T.lift2 - T.fuse2, pan: 0 }, { t: T.lift2, sfx: 'whistle', len: T.bang2 - T.lift2, pan: 0 }, { t: T.bang2, sfx: 'bang', pan: 0 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: T.bang2 + 0.35 + i * 0.17, sfx: 'paper', pan: -0.6 + (i % 4) * 0.4 })),
  { t: T.crick, sfx: 'cricket', pan: 0.3 }, { t: T.crick + 1.0, sfx: 'cricket', pan: -0.3 },
  { t: T.fuse3, sfx: 'fuse', len: T.lift3 - T.fuse3, pan: 0.4 }, { t: T.lift3, sfx: 'whistle', len: T.bang3 - T.lift3, pan: 0.2 }, { t: T.bang3, sfx: 'bigbang', pan: 0 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({ t: T.bang3 + 0.5 + i * 0.09, sfx: 'crackle', pan: -0.7 + (i % 6) * 0.28 })),
  { t: T.late, sfx: 'fuse', len: T.latePop - T.late, pan: -0.4 }, { t: T.latePop, sfx: 'plopp', pan: -0.3 },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
