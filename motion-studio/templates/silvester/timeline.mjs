// Silvester-Reel in der VP-CI, 120 BPM, 34 s, 9:16 und 4:5:
// Countdown 10…1 → Mitternacht: der Himmel wird Nacht, erste Feuerwerke → drei Raketen in Sektflaschen:
// „Stellenanzeige“ („Same procedure as every year!“ → Blindgänger, trauriges Wah-wah), „Massen-Mail“ (Knall, Serienbrief-Pannen
// regnen, Grillen zirpen), „Echte Direktansprache“ (Volltreffer: CI-Dreiecke formen 2027, großes Finale mit Auld Lang Syne)
// → Wachsgießen: das Wachs wird zum Telefonhörer – „Deutung: 2027 klingelt’s bei Ihnen“.
export const BPM = 120, DUR = 34;
const q = (n) => n * 60 / BPM;
export const T = {
  cd: 0, night: q(10), hook: q(11),
  proc1: q(15), proc2: q(17),
  fuse1: q(19), lift1: q(21), flop1: q(22.6), cap1: q(23.8),
  fuse2: q(28), lift2: q(29.2), bang2: q(31), cap2: q(31.6), crick: q(35),
  fuse3: q(39), lift3: q(40.2), bang3: q(42), cap3: q(43), form: q(44.2),
  end: q(48), finale: q(48), wax: q(58), drop: q(59.6), splash: q(60.2), morph: q(61), deut: q(62), out: DUR,
};
export const TXT = {
  eyebrow: 'SILVESTER 2026',
  cd: ['Countdown bis 2027', 'Gleich wird’s laut …'],
  hook: ['Drei Raketen für 2027', 'Mal sehen, welche zündet …'],
  proc: ['Same procedure as last year?', 'Same procedure as every year!'],
  r1: ['Rakete 1: Stellenanzeige', ''],
  cap1: ['Stellenanzeige: Blindgänger', 'Wie jedes Jahr. Passende Bewerbungen: 0'],
  cap2: ['Massen-Mail: Viel Knall', 'Antworten: *zirp* *zirp*'],
  cap3: ['Direktansprache: Volltreffer', 'Gezielt gezündet – persönlich am Telefon'],
  end: ['Guten Rutsch!', 'Auf ein Jahr mit den Richtigen an Bord'],
  wax: ['Und das Wachsgießen sagt …', 'Mal sehen, was 2027 bringt'],
  deut: ['Deutung: 2027 klingelt’s bei Ihnen', 'Guten Rutsch wünscht Voß & Partner'],
  web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
  labels: ['Stellenanzeige', 'Massen-Mail', 'Echte Direktansprache'],
  mails: ['Hallo {Vorname}', 'Sehr geehrte Damen und Herren', 'Spannende Opportunity!!!', 'Sind Sie wechselwillig?', 'Hi {{first_name}}',
    'Ich habe Ihr Profil gesehen …', 'Top-Gehalt!!!', 'Dear Candidate', 'Kurze Rückmeldung?', 'Noch offen für Neues?', 'Hallo Herr Frau', 'Ref: AW: AW: Job'],
};
// Feuerwerk: Mitternacht und großes Finale [Zeit, x (Anteil der Breite), y (Anteil der Höhe), Palette]
export const FIRE = [
  [q(10), 0.27, 0.30, 0], [q(10.5), 0.74, 0.25, 1], [q(11.2), 0.52, 0.17, 2], [q(13), 0.18, 0.36, 3], [q(13.6), 0.84, 0.33, 0],
  [q(44.5), 0.18, 0.22, 1], [q(46), 0.82, 0.2, 3],
  ...[0.25, 0.75, 0.5, 0.14, 0.86, 0.36, 0.64, 0.2, 0.8, 0.5].map((x, k) => [q(48 + k), x, [0.2, 0.24, 0.14, 0.36, 0.33, 0.6, 0.62, 0.55, 0.52, 0.3][k], k % 4]),
];
// Musik (scripts/music_silvester.mjs) liest T und FIRE; Geräusche als Cues
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.fuse1, sfx: 'fuse', len: T.lift1 - T.fuse1, pan: -0.4 }, { t: T.lift1, sfx: 'weak', pan: -0.4 }, { t: T.flop1 + 0.45, sfx: 'thud', pan: -0.4 },
  { t: T.fuse2, sfx: 'fuse', len: T.lift2 - T.fuse2, pan: 0 }, { t: T.lift2, sfx: 'whistle', len: T.bang2 - T.lift2, pan: 0 }, { t: T.bang2, sfx: 'bang', pan: 0 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: T.bang2 + 0.35 + i * 0.17, sfx: 'paper', pan: -0.6 + (i % 4) * 0.4 })),
  { t: T.crick, sfx: 'cricket', pan: 0.3 }, { t: T.crick + 1.0, sfx: 'cricket', pan: -0.3 },
  { t: T.fuse3, sfx: 'fuse', len: T.lift3 - T.fuse3, pan: 0.4 }, { t: T.lift3, sfx: 'whistle', len: T.bang3 - T.lift3, pan: 0.2 }, { t: T.bang3, sfx: 'bigbang', pan: 0 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({ t: T.bang3 + 0.5 + i * 0.09, sfx: 'crackle', pan: -0.7 + (i % 6) * 0.28 })),
  ...FIRE.map(([t, x]) => ({ t: t - 0.55, sfx: 'launch', len: 0.55, pan: (x - 0.5) * 1.4 })), ...FIRE.map(([t, x]) => ({ t, sfx: 'burst', pan: (x - 0.5) * 1.4 })),
  ...FIRE.map(([t, x]) => ({ t: t + 0.6, sfx: 'crackle', pan: (x - 0.5) * 1.4 })),
  { t: T.drop - 0.1, sfx: 'pour', pan: 0.1 }, { t: T.splash, sfx: 'splash', pan: 0 }, { t: T.morph, sfx: 'boing', pan: 0 },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
