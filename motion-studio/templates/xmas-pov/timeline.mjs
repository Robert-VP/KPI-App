// Instagram-Reel „POV: Du bist der Weihnachtsmann und Voß & Partner ruft an“, 9:16, 140 BPM (halbtaktig), 24 s.
// Klingeln (Daumen zögert über „Ablehnen“, nimmt dann an) → Drop → Chat Schlag auf Schlag → Stempel „BESETZT“ → Schlusskarte in der CI.
export const BPM = 140, DUR = 24;
const q = (n) => n * 60 / BPM;   // Beat
export const T = { caption: 0.2, ring: 0.5, hover: 1.6, accept: q(8), chat: q(8) + 0.35, stamp: q(44), end: q(48) };
// Chat: [Beat, wer (vp | s), Text]
export const CHAT = [
  [10, 'vp', 'Hallo Herr Claus, hier ist Voß & Partner. Haben Sie kurz Zeit?'],
  [14, 's', 'Im Dezember?!'],
  [17, 'vp', 'Wir hätten da eine spannende Position für Sie.'],
  [21, 's', 'Ich suche gar keinen neuen Job.'],
  [24, 'vp', 'Genau deshalb rufen wir an.'],
  [28, 's', 'Ich hab nicht mal einen Lebenslauf.'],
  [31, 'vp', 'Brauchen wir nicht. Ihre Referenz: 2 Mrd. Zustellungen in einer Nacht.'],
  [36, 's', 'Und die Rentiere?'],
  [39, 'vp', 'Kommen mit. Ist im Paket.'],
  [42, 's', '… wann kann ich anfangen?'],
].map(([b, who, txt]) => ({ t: q(b), who, txt }));
export const TXT = {
  pov: ['POV: Du bist der Weihnachtsmann', 'und Voß & Partner ruft an'],
  caller: 'Voß & Partner', callerSub: 'Ahlen · Mobil',
  end: ['Echte Direktansprache.', 'Sogar am Nordpol'], claim: 'Wir finden die Richtigen.',
};
// Musik (scripts/music_xmas_trap.mjs): Klingelton bis zum Annehmen, dann Beat; Stempel als Stopp mit Schlag
export const MUSIC = { drop: q(8), stamp: q(44), end: q(48) };
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.hover, sfx: 'tick', pan: -0.3 }, { t: T.accept - 0.05, sfx: 'click', pan: 0.3 },
  ...CHAT.filter((c) => c.who === 'vp').map((c) => ({ t: c.t - 0.55, sfx: 'type', pan: -0.3 })),
  ...CHAT.map((c) => ({ t: c.t, sfx: c.who === 'vp' ? 'recv' : 'send', pan: c.who === 'vp' ? -0.3 : 0.3 })),
  { t: T.stamp, sfx: 'stamp', pan: 0 }, { t: T.end, sfx: 'whoosh', pan: 0 },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
