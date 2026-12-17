// Kundenvideo „Echte Direktansprache“: Einstieg (Anzeige → ungelesene Nachrichten → „Deshalb rufen wir an.“) → alle Gründe scrollen durch,
// die fünf wichtigsten werden herausgepickt → einzeln erläutert → Abschluss mit Kontakt. 120 BPM, 54 s, 16:9 und 4:5, VP-CI.
export const BPM = 120, DUR = 54;
const q = (n) => n * 60 / BPM;
export const T = {
  h1: 0.4, h2: q(8), h3: q(14), sub3: q(16),
  list: q(24), scroll: q(25), scrollEnd: q(42), gather: q(43), focusHead: q(44),
  pros: [q(48), q(57), q(66), q(75), q(84)], cta: q(94), end: DUR,
};
export const TXT = {
  eyebrow: 'ECHTE DIREKTANSPRACHE',
  h1: 'Die Besten lesen keine Stellenanzeigen', h2: 'Und auf Nachrichten antworten sie selten', h3: 'Deshalb rufen wir an',
  sub3: ['Gezielt recherchiert. Persönlich am Telefon.', 'Nicht per Massen-Mail – und nicht nur über Business-Plattformen.'],
  goal: ['Ziel der Erstansprache: ein persönliches Telefonat', 'Danach: Qualifizierung in persönlichen Gesprächen'],
  listHead: 'Gründe für echte Direktansprache', focusHead: 'Fünf davon im Detail',
  cta: ['Sie lernen Menschen kennen,', 'mit denen wir gesprochen haben', '– nicht nur Profile'],
  ctaBtn: 'Sprechen wir über Ihre Position.', web: 'voss-partner.de',
  sites: [['Ahlen', '02528 / 9501-77'], ['Stuttgart', '0711 / 3346-45']],
};
// Alle Gründe (scrollende Liste); die mit * werden herausgepickt und danach erläutert
export const GRUENDE = [
  '*Erreicht den verdeckten Arbeitsmarkt', '*Die Besten statt der Verfügbaren', 'Gezielt bei Wettbewerbern', 'Lösung für Engpassprofile',
  'Persönlich statt anonym', 'Sofort im Dialog', 'Der Mensch hinter dem Profil', '*Ein Anruf geht nicht unter',
  '*Erreicht auch Kandidaten ohne Plattform-Profil', 'Überzeugen statt informieren', 'Vertraulich – kein schriftlicher Verlauf', 'Interesse und Wechselbereitschaft früh geklärt',
  'Kein Streuverlust', '*Fachgespräch auf Augenhöhe', 'Wechselhürden direkt ausräumen', 'Aktiv ab dem ersten Tag',
  'Planbar mit klarem Zwischenstand', 'Ehrliches Feedback aus dem Markt', 'Überblick über die relevanten Köpfe', 'Vertrauliche Besetzung ohne Anzeige',
  'Wertschätzende Visitenkarte für Ihr Unternehmen',
];
// Die fünf wichtigsten, erläutert: [Titel (wie in GRUENDE), Erklärung, Bild]
export const PROS = [
  ['Erreicht den verdeckten Arbeitsmarkt', 'Die meisten guten Leute sind in Anstellung und suchen nicht. Eine Anzeige erreicht sie nicht – ein Anruf schon.', 'eisberg'],
  ['Die Besten statt der Verfügbaren', 'Wir sprechen an, wer am besten passt – nicht nur, wer gerade zufällig sucht.', 'menge'],
  ['Ein Anruf geht nicht unter', 'Nachrichten auf Business-Plattformen verschwinden in der Flut. Ein persönlicher Anruf wird wahrgenommen.', 'anruf'],
  ['Erreicht auch Kandidaten ohne Plattform-Profil', 'Viele gute Fachkräfte und Führungskräfte haben kein aktuelles Online-Profil. Wir finden sie trotzdem – über Recherche und Telefon.', 'offline'],
  ['Fachgespräch auf Augenhöhe', 'Unsere Berater kennen die Branche. Wer die Sprache der Kandidaten spricht, wird am Telefon ernst genommen.', 'fach'],
];
export const DIALOG = [
  [0, 'Sie verantworten den Fachgroßhandel in Süddeutschland?'], [1, 'Ja – vor allem Wärmepumpen und Lüftung.'],
  [0, 'Wie läuft bei Ihnen das Projektgeschäft?'], [1, 'Gut. Aber ich suche mehr Verantwortung.'],
];
// Scrollposition der Liste: Index der Zeile, die gerade die Lesemarke passiert (Sinus-Ease von f0 bis f1)
const F0 = -0.6, F1 = GRUENDE.length - 1 + 0.5;
export const listPos = (t) => { const x = Math.min(1, Math.max(0, (t - T.scroll) / (T.scrollEnd - T.scroll))); return F0 + (F1 - F0) * (1 - Math.cos(Math.PI * x)) / 2; };
export const crossT = (i) => { let a = T.scroll, b = T.scrollEnd; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (listPos(m) < i) a = m; else b = m; } return b; };
// Musik (scripts/music_imagefilm.mjs --style techno --sections …)
export const SECTIONS = '0:intro,8:light,24:drive,48:perc,94:peak,104:outro';
const r = (x) => Math.round(x * 10000) / 10000;
export const CUES = [
  { t: T.h1, sfx: 'thump' }, { t: T.h2, sfx: 'whoosh', pan: 0.3 }, { t: T.h3, sfx: 'thump' }, { t: T.h3 + 0.3, sfx: 'ding', pan: 0 },
  { t: T.list, sfx: 'whoosh', pan: 0 },
  ...GRUENDE.map((g, i) => (g.startsWith('*') ? { t: crossT(i), sfx: 'ding', pan: 0.3 } : { t: crossT(i), sfx: 'tick', pan: -0.4 + (i % 5) * 0.2 })).filter((c) => c.t > T.scroll + 0.05),
  { t: T.gather, sfx: 'whoosh', pan: 0 }, ...T.pros.map((p) => ({ t: p, sfx: 'whoosh', pan: 0 })), ...T.pros.map((p) => ({ t: p + 0.5, sfx: 'pop', pan: 0.2 })),
  { t: T.cta, sfx: 'thump' },
].map((c) => ({ ...c, t: r(c.t) })).sort((a, b) => a.t - b.t);
