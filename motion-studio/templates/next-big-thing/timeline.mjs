// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 29,5 s, 9:16 und 4:5.
// Einstieg 2026 → 2027 auf dem Glockenschlag → Intro (THE / NEXT / BIG / THING) → 18 Themen im Halbsekundentakt → „2027 wird groß. Für die ganze Branche.“ → Stille
// → Drop: Kachelwand „Und überall braucht es die passenden Köpfe.“ → „Wir sind mittendrin.“: Messen 2027, dann Zähler 34 → 35 Jahre
// am Markt mit Jubiläums-Siegel → Logo „Die Personalberatung der Branche.“ (Siegel bleibt)
// → „Guten Rutsch!“ mit Siegel neben dem Logo, „Ihr Next Big Thing? Sprechen Sie uns an.“ und Fußband.
export const BPM = 120, DUR = 29.5;
export const T = {
  open: 0, roll: 1.0,   // Einstieg: „2026“ steht, auf dem Glockenschlag rollt die 6 auf eine goldene 7
  intro: [2.0, 2.5, 3.0, 3.5], kommt: 4.0, topics: 5.5, step: 0.5, flash: 13.5, fstep: 0.125,   // flash: nur noch Taktmarke für die Musik; die 18 Themen laufen bis T.ask
  ask: 14.5, wstep: 0.2, silence: 16.0,
  drop: 16.5, roles: 16.5, rstep: 0.5, mitten: 20.5, messen: 20.75, mstep: 0.125, mhl: 21.5, jahre: 22.5, flip: 23.5, seal: 24.0, markt: 24.5, end: 26.0, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Heizungstechnik', 'Wärmepumpen', 'Fernwärme', 'Kommunale Wärmeplanung', 'Lüftungstechnik', 'Klimatechnik', 'Gewerbliche Kältetechnik', 'Industrielle Kältetechnik', 'Natürliche Kältemittel',
    'Precision Cooling für Rechenzentren', 'Gebäudeautomation', 'Sanitärtechnik', 'Rohrsysteme', 'Trinkwasserhygiene', 'Pumpentechnik', 'Armaturen', 'Tiefbau', 'Brandschutz'],
  ask: [['2027', 'wird', 'groß.'], ['Für', 'die', 'ganze', 'Branche.']],
  mitten: 'Wir sind mittendrin.', ishBadge: 'WELTLEITMESSE', messenEyebrow: 'MESSEN 2027',
  seal: { n: '35', w: 'JAHRE', ring: 'VOSS & PARTNER · SEIT 1992 · ' },
  markt: { eyebrow: 'IHR MARKTBEGLEITER', head: 'Die Personalberatung der Branche.' },
  jahre: { eyebrow: '1992 – 2027', line: 'Jahre am Markt.' },
  eyebrow: 'SILVESTER 2026', endH: 'Guten Rutsch!', endS: 'Ihr Team von Voß & Partner', cta: ['Ihr Next Big Thing?', 'Sprechen Sie uns an.'],
  web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
};
// Kachelwand wie im Imagefilm (fiktive, typische Positionen, keine konkreten Mandate): [Ebene, Titel, Branche]
// Ohne die Rollen, die für dieses Video gestrichen wurden (Fachplaner, Ingenieure, Anwendungstechniker, Technische Leiter).
export const POS = [
  ['GESCHÄFTSFÜHRUNG', 'Geschäftsführer (m/w/d)', 'Technische Gebäudeausrüstung'], ['GESCHÄFTSFÜHRUNG', 'CFO (m/w/d)', 'Versorgungstechnik'],
  ['GESCHÄFTSFÜHRUNG', 'Technischer Geschäftsführer (m/w/d)', 'Armaturentechnik'], ['GESCHÄFTSFÜHRUNG', 'COO (m/w/d)', 'Anlagenbau'],
  ['GESCHÄFTSFÜHRUNG', 'Prokurist (m/w/d)', 'Technischer Großhandel'], ['VERTRIEBSLEITUNG', 'Head of Sales (m/w/d)', 'Gebäudeautomation'],
  ['LEITUNG', 'Werkleiter (m/w/d)', 'Komponentenfertigung Lüftungstechnik'], ['LEITUNG', 'Kaufmännischer Leiter (m/w/d)', 'SHK-Großhandel'],
  ['LEITUNG', 'Leiter Forschung & Entwicklung (m/w/d)', 'Kältetechnik'], ['VERTRIEBSLEITUNG', 'Vertriebsleiter (m/w/d)', 'Kälte- und Klimatechnik'],
  ['VERTRIEBSLEITUNG', 'Vertriebsleiter (m/w/d)', 'Industriearmaturen'], ['VERTRIEBSLEITUNG', 'Exportleiter (m/w/d)', 'Pumpen- und Armaturentechnik'],
  ['LEITUNG', 'Leiter Kundendienst (m/w/d)', 'Wärmepumpentechnik'], ['LEITUNG', 'Leiter Akademie & Schulung (m/w/d)', 'Heizungstechnik'],
  ['LEITUNG', 'Niederlassungsleiter (m/w/d)', 'Technischer Großhandel'], ['LEITUNG', 'Projektleiter Großprojekte (m/w/d)', 'Rohrleitungsbau'],
  ['LEITUNG', 'Leiter Produktmanagement (m/w/d)', 'MSR-/Elektrotechnik'], ['LEITUNG', 'Leiter Qualitätsmanagement (m/w/d)', 'Ventiltechnik'],
  ['LEITUNG', 'Leiter Einkauf & Supply Chain (m/w/d)', 'Haustechnik'], ['VERTRIEB', 'Key Account Manager (m/w/d)', 'Energietechnik'],
  ['VERTRIEB', 'Key Account Manager Versorger (m/w/d)', 'Wasser- und Gasarmaturen'], ['VERTRIEB', 'Gebietsverkaufsleiter (m/w/d)', 'Sanitärtechnik'],
  ['VERTRIEB', 'Vertriebsingenieur (m/w/d)', 'Lüftungstechnik'], ['FACH', 'Produktmanager (m/w/d)', 'Armaturen'],
  ['VERTRIEB', 'Technischer Berater (m/w/d)', 'Wasseraufbereitung'], ['FACH', 'Konstrukteur (m/w/d)', 'Anlagenbau'],
];
export const WALL = { eyebrow: 'POSITIONEN, DIE WIR BESETZEN', head: 'Und überall braucht es die passenden Köpfe.', note: 'Beispielhafte Positionen – unsere Mandate bleiben vertraulich.' };
// Messen 2027 laut voss-partner.de/#messen: [Datum, Messe, Ort, Highlight]; eltefa und ISH stechen als goldene Kacheln heraus
// 4. Wert: 1 = Highlight (gold), 2 = Top-Highlight (ISH: wird groß herausgestellt, Rest tritt zurück)
export const MESSEN = [['11.–15.01.', 'BAU', 'München'], ['04.–05.02.', 'Oldenburger Rohrleitungsforum', 'Oldenburg', 1], ['16.–18.02.', 'Elektrotechnik', 'Dortmund', 1],
  ['02.–04.03.', 'eltefa', 'Stuttgart', 1], ['15.–19.03.', 'ISH', 'Frankfurt', 2], ['14.–15.04.', 'Tausendwasser', 'Berlin']];
