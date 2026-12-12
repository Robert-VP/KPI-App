// Kundenvideo „Echte Direktansprache“: Einstieg (Anzeige → ungelesene Nachrichten → „Deshalb rufen wir an.“) → alle Gründe als Liste
// → die fünf wichtigsten erläutert → Abschluss mit Kontakt. 120 BPM, 50 s, 16:9 und 4:5, VP-CI.
export const BPM = 120, DUR = 50;
const q = (n) => n * 60 / BPM;
export const T = {
  h1: 0.4, h2: q(8), h3: q(14), sub3: q(16),
  list: q(24), listHL: q(34), focus: q(38),
  pros: [q(40), q(49), q(58), q(67), q(76)], cta: q(86), end: DUR,
};
export const TXT = {
  eyebrow: 'ECHTE DIREKTANSPRACHE',
  h1: 'Die Besten lesen keine Stellenanzeigen', h2: 'Und auf Nachrichten antworten sie selten', h3: 'Deshalb rufen wir an',
  sub3: ['Gezielt recherchiert. Persönlich am Telefon.', 'Nicht per Massen-Mail – und nicht nur über Business-Plattformen.'],
  goal: 'Ziel ist immer: den Kandidaten ans Telefon zu bekommen.',
  listHead: 'Gründe für echte Direktansprache',
  cta: ['Sie lernen Menschen kennen,', 'mit denen wir gesprochen haben', '– nicht nur Profile'],
  ctaBtn: 'Sprechen wir über Ihre Position.', web: 'voss-partner.de',
  sites: [['Ahlen', '02528 / 9501-77'], ['Stuttgart', '0711 / 3346-45']],
};
// Alle Vorteile (Wand), die mit * werden danach erläutert
export const GRUENDE = [
  '*Erreicht den verdeckten Arbeitsmarkt', '*Die Besten statt der Verfügbaren', 'Gezielt bei Wettbewerbern und Partnern', 'Lösung für Engpassprofile',
  'Persönlich statt anonym', 'Sofort im Dialog', '*Echtes Bild statt Profil', '*Ein Anruf geht nicht unter',
  'Erreicht auch Kandidaten ohne Plattform-Profil', 'Überzeugen statt informieren', 'Vertraulich – kein schriftlicher Verlauf', '*Vorqualifiziert im ersten Gespräch',
  'Kein Streuverlust', 'Fachgespräch auf Augenhöhe', 'Wechselhürden direkt ausräumen', 'Aktiv ab dem ersten Tag',
  'Planbar mit klarem Zwischenstand', 'Ehrliches Feedback aus dem Markt', 'Überblick über die relevanten Köpfe', 'Vertrauliche Besetzung ohne Anzeige',
  'Wertschätzende Visitenkarte für Ihr Unternehmen',
];
// Die fünf wichtigsten, erläutert: [Titel, Erklärung, Bild]
export const PROS = [
  ['Erreicht den verdeckten Arbeitsmarkt', 'Die meisten guten Leute sind in Anstellung und suchen nicht. Eine Anzeige erreicht sie nicht – ein Anruf schon.', 'eisberg'],
  ['Ein Anruf geht nicht unter', 'Nachrichten auf Business-Plattformen verschwinden in der Flut. Ein persönlicher Anruf wird wahrgenommen.', 'anruf'],
  ['Echtes Bild statt Profil', 'Motivation, Wechselgründe und Persönlichkeit hört man im Gespräch – nicht in einem Profiltext.', 'profil'],
  ['Vorqualifiziert im ersten Gespräch', 'Fachlich und persönlich geprüft. Wechselbereitschaft, Gehalt und Kündigungsfrist sind früh geklärt.', 'check'],
  ['Die Besten statt der Verfügbaren', 'Wir suchen nach Eignung – nicht danach, wer gerade zufällig sucht.', 'menge'],
];
export const CHECKS = ['Fachlich', 'Persönlich', 'Motivation', 'Wechselbereitschaft', 'Gehalt', 'Kündigungsfrist'];
// Musik (scripts/music_imagefilm.mjs --style techno --sections …)
export const SECTIONS = '0:intro,8:light,24:drive,40:perc,86:peak,96:outro';
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.h1, sfx: 'thump' }, { t: T.h2, sfx: 'whoosh', pan: 0.3 }, { t: T.h3, sfx: 'thump' }, { t: T.h3 + 0.3, sfx: 'ding', pan: 0 },
  { t: T.list, sfx: 'whoosh', pan: 0 }, ...GRUENDE.map((_, i) => ({ t: T.list + 0.6 + i * 0.16, sfx: 'tick', pan: -0.5 + (i % 6) * 0.2 })),
  { t: T.listHL, sfx: 'ding', pan: 0 }, ...T.pros.map((p) => ({ t: p, sfx: 'whoosh', pan: 0 })), ...T.pros.map((p) => ({ t: p + 0.5, sfx: 'pop', pan: 0.2 })),
  { t: T.cta, sfx: 'thump' },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
