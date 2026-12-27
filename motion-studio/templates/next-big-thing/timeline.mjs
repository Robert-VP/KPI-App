// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 30 s, 9:16 und 4:5.
// Intro (THE / NEXT / BIG / THING) → 16 Themen im Halbsekundentakt → Rückblende im Achteltakt → „Und wer macht das alles möglich?“
// → Stille → Drop: „Die Richtigen.“ → Kachelwand der Positionen → Voß & Partner als die Personalberatung der Branche
// → Zähler 34 → 35 Jahre am Markt → „Wir finden die Richtigen.“
// → „2027 kann kommen.“ → Abschluss mit Fußband.
export const BPM = 120, DUR = 30;
export const T = {
  intro: [0, 0.5, 1.0, 1.5], kommt: 2.0, topics: 3.5, step: 0.5, flash: 11.5, fstep: 0.125, ask: 12.5, silence: 14.0,
  drop: 14.5, roles: 15.5, rstep: 0.5, markt: 19.5, jahre: 21.5, flip: 22.5, claim: 23.5, kommen: 25.0, end: 26.5, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Heizungstechnik', 'Wärmepumpen', 'Fernwärme', 'Kommunale Wärmeplanung', 'Lüftungstechnik', 'Klimatechnik', 'Gewerbliche Kältetechnik', 'Industrielle Kältetechnik', 'Natürliche Kältemittel',
    'Precision Cooling für Rechenzentren', 'Gebäudeautomation', 'Trinkwasserhygiene', 'Pumpentechnik', 'Armaturen', 'Tiefbau', 'Brandschutz'],
  ask: ['Und', 'wer', 'macht', 'das', 'alles', 'möglich?'],
  richtigen: 'Die Richtigen.', richtigenSub: 'Führungskräfte und Spezialisten, die Technik voranbringen.',
  markt: { eyebrow: 'IHR MARKTBEGLEITER SEIT 1992', head: 'Die Personalberatung der Branche.' },
  jahre: { eyebrow: '1992 – 2027', line: 'Jahre für Sie am Markt.', sub: 'Danke für Ihr Vertrauen.' },
  claimLine: 'Wir finden die Richtigen.', kommen: ['2027', 'kann kommen.'],
  eyebrow: 'SILVESTER 2026', endH: 'Guten Rutsch!', endS: 'Auf ein starkes 2027 mit den Richtigen an Bord',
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
export const WALL = { eyebrow: 'POSITIONEN, DIE WIR BESETZEN', head: 'Unterschiedliche Ebenen. Ein Fokus: Technik.', note: 'Beispielhafte Positionen – unsere Mandate bleiben vertraulich.' };
