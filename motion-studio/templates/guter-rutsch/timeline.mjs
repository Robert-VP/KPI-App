// „Guten Rutsch“-Reel in der VP-CI (heller Stellenanzeigen-Look), 120 BPM, 16 s, 9:16 und 4:5:
// 2026 steht da → eine Rutsche wird gezeichnet → die „6“ wackelt und saust die Rutsche hinunter (Lotusflöte) → eine goldene „7“
// fällt an ihren Platz: 2027 → „Guten Rutsch ins neue Jahr!“ → Vorsätze für 2027 werden abgehakt → Abschluss mit Fußband.
export const BPM = 120, DUR = 16;
const q = (n) => n * 60 / BPM;
export const T = {
  hook: q(0.2), year: q(0.4), slide: q(2.4), wobble: q(4.4), go: q(6), out: q(8.4), drop: q(9), land: q(10),
  cap2: q(10.4), list: q(16), items: [q(17.2), q(19.2), q(21.2)], end: q(25), rain: q(26), out2: DUR,
};
export const TXT = {
  eyebrow: 'SILVESTER 2026',
  caps: [['2026 war ein gutes Jahr.', 'Jetzt fehlt nur noch der Rutsch …'], ['Guten Rutsch ins neue Jahr!', 'Auf ein Jahr mit den Richtigen an Bord'], ['Unsere Vorsätze', 'Fest eingeplant für 2027:'], ['Guten Rutsch!', 'Das wünscht Ihnen Voß & Partner']],
  items: ['Mehr Telefon, weniger Massen-Mail', 'TGA-Fachkräfte und Unternehmen zusammenbringen', 'Die Richtigen finden. Wie immer.'],
  endLine: 'Wir freuen uns auf viele gute Gespräche in 2027.',
  web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
};
