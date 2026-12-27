// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 26 s, 9:16 und 4:5.
// Intro (THE / NEXT / BIG / THING) → 16 Themen im Halbsekundentakt → Rückblende im Achteltakt → „Und wer macht das alles möglich?“
// → Stille → Drop: Logo + „Die Richtigen.“ → 8 Rollen → „Wir finden sie.“ → „2027 kann kommen.“ → Abschluss mit Fußband.
export const BPM = 120, DUR = 26;
export const T = {
  intro: [0, 0.5, 1.0, 1.5], kommt: 2.0, topics: 3.5, step: 0.5, flash: 11.5, fstep: 0.125, ask: 12.5, silence: 14.0,
  drop: 14.5, richtigen: 15.0, roles: 15.5, rstep: 0.5, finden: 19.5, kommen: 21.0, end: 22.5, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Heizungstechnik', 'Wärmepumpen', 'Fernwärme', 'Kommunale Wärmeplanung', 'Lüftungstechnik', 'Klimatechnik', 'Gewerbliche Kältetechnik', 'Industrielle Kältetechnik', 'Natürliche Kältemittel',
    'Precision Cooling für Rechenzentren', 'Gebäudeautomation', 'Trinkwasserhygiene', 'Pumpentechnik', 'Armaturen', 'Tiefbau', 'Brandschutz'],
  ask: ['Und', 'wer', 'macht', 'das', 'alles', 'möglich?'],
  richtigen: 'Die Richtigen.',
  roles: ['Geschäftsführer', 'Niederlassungsleiter', 'Projektleiter', 'Vertriebsingenieure', 'Key Account Manager', 'Produktmanager', 'Konstrukteure', 'Werkleiter'],
  finden: 'Wir finden sie.', kommen: ['2027', 'kann kommen.'],
  eyebrow: 'SILVESTER 2026', endH: 'Guten Rutsch!', endS: 'Auf ein starkes 2027 mit den Richtigen an Bord',
  web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
};
