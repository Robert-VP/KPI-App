// Teil 2 des POV-Reels: der Weihnachtsmann ist im Gespräch, neue Pointen → Stempel „BESETZT“ → das Handy klingelt erneut: der Osterhase
// → „Fortsetzung folgt …“ → Schlusskarte. 140 BPM, 28 s.
export const BPM = 140, DUR = 28;
const q = (n) => n * 60 / BPM;
export const T = { caption: 0.2, ring: 0.5, hover: 1.6, accept: q(8), chat: q(8) + 0.35, stamp: q(44), ring2: q(48), cont: q(54), end: q(57) };
export const CHAT = [
  [10, 'vp', 'Herr Claus, wir hatten telefoniert. Haben Sie nachgedacht?'],
  [14, 's', 'Woher haben Sie überhaupt meine Nummer?'],
  [17, 'vp', 'Wir haben Ihren Wunschzettel gelesen.'],
  [21, 's', 'Ich bin seit 300 Jahren beim selben Arbeitgeber.'],
  [24, 'vp', 'Dann wird es Zeit für den nächsten Karriereschritt.'],
  [28, 's', 'Und das Gehalt?'],
  [31, 'vp', 'Deutlich mehr als Milch und Kekse.'],
  [35, 's', 'Wer übernimmt dann meine Tour?'],
  [38, 'vp', 'Wir finden auch Ihren Nachfolger. Diskret – Ihre Elfen erfahren nichts.'],
  [42, 's', 'Deal.'],
].map(([b, who, txt]) => ({ t: q(b), who, txt }));
export const TXT = {
  pov: ['POV: Du bist der Weihnachtsmann', 'und Voß & Partner ruft an – Teil 2'],
  caller: 'Voß & Partner', callerSub: 'Ahlen · Mobil',
  next: { caller: 'Osterhase', callerSub: 'Mobil · 3. Anruf heute' }, cont: 'Fortsetzung folgt …',
  end: ['Echte Direktansprache.', 'Sogar am Nordpol'], claim: 'Wir finden die Richtigen.',
};
export const MUSIC = { drop: q(8), stamp: q(44), ring2: q(48), cont: q(54), end: q(57) };
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.hover, sfx: 'tick', pan: -0.3 }, { t: T.accept - 0.05, sfx: 'click', pan: 0.3 },
  ...CHAT.filter((c) => c.who === 'vp').map((c) => ({ t: c.t - 0.55, sfx: 'type', pan: -0.3 })),
  ...CHAT.map((c) => ({ t: c.t, sfx: c.who === 'vp' ? 'recv' : 'send', pan: c.who === 'vp' ? -0.3 : 0.3 })),
  { t: T.stamp, sfx: 'stamp', pan: 0 }, { t: T.ring2, sfx: 'whoosh', pan: 0 }, { t: T.end, sfx: 'whoosh', pan: 0 },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
