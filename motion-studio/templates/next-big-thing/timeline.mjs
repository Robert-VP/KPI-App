// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 30,5 s, 9:16 und 4:5.
// Intro (THE / NEXT / BIG / THING) → 16 Themen im Halbsekundentakt → Rückblende → „2027 wird groß. Für die ganze Branche.“ → Stille
// → Drop: Kachelwand „Und überall braucht es die passenden Köpfe.“ → „Wir sind mittendrin.“: Messen 2027, dann Zähler 34 → 35 Jahre
// am Markt mit Jubiläums-Siegel → Logo „Die Personalberatung der Branche.“ (Siegel bleibt) → Raketen über der Stadt:
// „Danke für Ihr Vertrauen. Auf ein starkes 2027!“ → „Guten Rutsch!“ mit Siegel neben dem Logo und Fußband.
export const BPM = 120, DUR = 30.5;
export const T = {
  intro: [0, 0.5, 1.0, 1.5], kommt: 2.0, topics: 3.5, step: 0.5, flash: 11.5, fstep: 0.125, ask: 12.5, wstep: 0.2, silence: 14.0,
  drop: 14.5, roles: 14.5, rstep: 0.5, mitten: 18.5, messen: 18.75, mstep: 0.25, mhl: 20.0, jahre: 20.5, flip: 21.5, seal: 22.0, markt: 22.5, staerk: 24.0, end: 27.0, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Heizungstechnik', 'Wärmepumpen', 'Fernwärme', 'Kommunale Wärmeplanung', 'Lüftungstechnik', 'Klimatechnik', 'Gewerbliche Kältetechnik', 'Industrielle Kältetechnik', 'Natürliche Kältemittel',
    'Precision Cooling für Rechenzentren', 'Gebäudeautomation', 'Trinkwasserhygiene', 'Pumpentechnik', 'Armaturen', 'Tiefbau', 'Brandschutz'],
  ask: [['2027', 'wird', 'groß.'], ['Für', 'die', 'ganze', 'Branche.']],
  mitten: 'Wir sind mittendrin.', messenEyebrow: 'MESSEN 2027',
  seal: { n: '35', w: 'JAHRE', ring: 'PERSONALBERATUNG · SEIT 1992 · ' },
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
// Messen 2027 laut voss-partner.de/#messen: [Datum, Messe, Ort, Highlight]; eltefa und ISH stechen als goldene Kacheln heraus
export const MESSEN = [['11.–15.01.', 'BAU', 'München'], ['04.–05.02.', 'Oldenburger Rohrleitungsforum', 'Oldenburg'], ['16.–18.02.', 'Elektrotechnik', 'Dortmund'],
  ['02.–04.03.', 'eltefa', 'Stuttgart', 1], ['15.–19.03.', 'ISH', 'Frankfurt', 1], ['14.–15.04.', 'Tausendwasser', 'Berlin']];
// Raketen bei „Auf ein starkes 2027!“: [Start (s), x (0…1), Gipfel y (0…1), Farbe, Art 0 Pfingstrose / 1 Goldregen / 2 Ring]; Steigzeit 0,55 s
export const RISE = 0.55;
export const ROCKETS = [[23.75, 0.22, 0.2, 0, 0], [24.0, 0.74, 0.15, 2, 0], [24.2, 0.5, 0.26, 1, 2], [24.45, 0.12, 0.3, 3, 0], [24.6, 0.88, 0.25, 0, 1],
  [24.85, 0.36, 0.12, 4, 0], [25.0, 0.62, 0.3, 2, 2], [25.2, 0.18, 0.17, 1, 1], [25.35, 0.8, 0.1, 3, 0], [25.55, 0.45, 0.2, 0, 0], [25.7, 0.92, 0.32, 4, 2],
  [25.85, 0.28, 0.27, 2, 0],
  // Finale: sieben Raketen gleichzeitig, Goldregen in der Mitte
  [26.0, 0.08, 0.22, 0, 1], [26.0, 0.3, 0.14, 2, 0], [26.02, 0.5, 0.08, 0, 1], [26.02, 0.7, 0.14, 3, 0], [26.05, 0.92, 0.22, 0, 1], [26.1, 0.4, 0.3, 1, 2], [26.1, 0.62, 0.3, 4, 2]];
