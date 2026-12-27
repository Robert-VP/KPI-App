// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 29 s, 9:16 und 4:5.
// Intro (THE / NEXT / BIG / THING) → 16 Themen im Halbsekundentakt → Rückblende → „2027 wird groß. Für die ganze Branche.“ → Stille
// → Drop: Kachelwand „Und überall braucht es die passenden Köpfe.“ → „Wir sind mittendrin. Seit 1992.“ → Zähler 34 → 35 Jahre am Markt
// → Logo „Die Personalberatung der Branche.“ → Raketen: „Danke für Ihr Vertrauen. Auf ein starkes 2027!“ → „Guten Rutsch!“ mit Fußband.
export const BPM = 120, DUR = 29;
export const T = {
  intro: [0, 0.5, 1.0, 1.5], kommt: 2.0, topics: 3.5, step: 0.5, flash: 11.5, fstep: 0.125, ask: 12.5, wstep: 0.2, silence: 14.0,
  drop: 14.5, roles: 14.5, rstep: 0.5, mitten: 18.5, jahre: 19.5, flip: 20.5, markt: 21.5, staerk: 23.0, end: 25.5, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Heizungstechnik', 'Wärmepumpen', 'Fernwärme', 'Kommunale Wärmeplanung', 'Lüftungstechnik', 'Klimatechnik', 'Gewerbliche Kältetechnik', 'Industrielle Kältetechnik', 'Natürliche Kältemittel',
    'Precision Cooling für Rechenzentren', 'Gebäudeautomation', 'Trinkwasserhygiene', 'Pumpentechnik', 'Armaturen', 'Tiefbau', 'Brandschutz'],
  ask: [['2027', 'wird', 'groß.'], ['Für', 'die', 'ganze', 'Branche.']],
  mitten: ['Wir sind mittendrin.', 'Seit 1992.'],
  markt: { eyebrow: 'IHR MARKTBEGLEITER', head: 'Die Personalberatung der Branche.' },
  jahre: { eyebrow: '1992 – 2027', line: 'Jahre am Markt.' },
  staerk: { danke: 'Danke für Ihr Vertrauen.', l1: 'Auf ein starkes', l2: '2027!' },
  eyebrow: 'SILVESTER 2026', endH: 'Guten Rutsch!', endS: 'Ihr Team von Voß & Partner',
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
// Raketen bei „Auf ein starkes 2027!“: [Start (s), x (0…1), Gipfel y (0…1), Farbe]; Steigzeit 0,55 s
export const RISE = 0.55;
export const ROCKETS = [[22.85, 0.24, 0.2, 0], [23.2, 0.72, 0.16, 2], [23.45, 0.47, 0.27, 1], [23.75, 0.14, 0.24, 3], [24.0, 0.84, 0.21, 0], [24.25, 0.56, 0.13, 4], [24.5, 0.32, 0.29, 2], [24.75, 0.76, 0.26, 1], [24.95, 0.5, 0.18, 0]];
