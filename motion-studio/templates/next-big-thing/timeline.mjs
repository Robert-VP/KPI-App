// „The Next Big Thing“: Neujahrs-Trailer in der VP-CI, 120 BPM (1 Schlag = 0,5 s), 24 s, 9:16 und 4:5.
// Intro (THE / NEXT / BIG / THING) → 12 Themen im Halbsekundentakt → Rückblende im Achteltakt → „Und wer macht das alles möglich?“
// → Stille → Drop: Logo + „Die Richtigen.“ → 8 Rollen → „Wir finden sie.“ → „2027 kann kommen.“ → Abschluss mit Fußband.
export const BPM = 120, DUR = 24;
export const T = {
  intro: [0, 0.5, 1.0, 1.5], kommt: 2.0, topics: 3.5, step: 0.5, flash: 9.5, fstep: 0.125, ask: 10.5, silence: 12.0,
  drop: 12.5, richtigen: 13.0, roles: 13.5, rstep: 0.5, finden: 17.5, kommen: 19.0, end: 20.5, out: DUR,
};
export const TXT = {
  intro: ['THE', 'NEXT', 'BIG', 'THING'], kommt: 'kommt 2027.',
  topics: ['Wärmepumpen', 'Rechenzentren kühlen', 'Fernwärme', 'Smart Building', 'CO₂-Kälte', 'Klimatechnik', 'Saubere Luft', 'Trinkwasserhygiene', 'Effiziente Pumpen', 'Brandschutz', 'Kommunale Wärmeplanung', 'Photovoltaik und Speicher'],
  ask: ['Und', 'wer', 'macht', 'das', 'alles', 'möglich?'],
  richtigen: 'Die Richtigen.',
  roles: ['Geschäftsführer', 'Niederlassungsleiter', 'Projektleiter', 'Vertriebsingenieure', 'Key Account Manager', 'Produktmanager', 'Konstrukteure', 'Werkleiter'],
  finden: 'Wir finden sie.', kommen: ['2027', 'kann kommen.'],
  eyebrow: 'SILVESTER 2026', endH: 'Guten Rutsch!', endS: 'Auf ein starkes 2027 mit den Richtigen an Bord',
  web: 'voss-partner.de', claim: 'Wir finden die Richtigen',
};
