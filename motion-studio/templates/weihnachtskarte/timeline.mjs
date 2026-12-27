// Weihnachtskarten-Reel in der VP-CI, 120 BPM, 19 s, 9:16 und 4:5:
// Ein weißes Linien-Ornament baut sich Strich für Strich auf (Mittelsäule aus VP-Dreiecken, Girlanden, Rahmen, Tannenbaum aus Dreiecken,
// Schneeflocken, Zweige), dann ein Medaillon mit Strahlenkranz → das V&P-Logo erscheint auf weißem Kreis → „Frohe Weihnachten“.
export const BPM = 120, DUR = 19;
const q = (n) => n * 60 / BPM;
export const T = {
  col: q(0.4), gable: q(3), frame: q(6), bottom: q(8.4), corners: q(10.8), snow: q(12.8), vines: q(16),
  medal: q(19), rays: q(21), disc: q(24), logo: q(24.4), top: q(26), title: q(27.2), sub: q(28.8), sweep: q(32), twinkle: q(35), out: DUR,
};
export const TXT = { name: ['Voß', ' & ', 'Partner'], title: 'FROHE WEIHNACHTEN', sub: 'und ein erfolgreiches neues Jahr' };
