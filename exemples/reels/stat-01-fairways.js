/* Stat 01 — Fairways touchés (fairwayPct, leftRoughPct, rightRoughPct). */
const SHOTS = [ // x offset from the centre line (px), y landing, lie
  [-40, 820, 'fw'], [70, 760, 'fw'], [-230, 800, 'L'], [20, 880, 'fw'], [140, 790, 'fw'], [-90, 740, 'fw'], [260, 830, 'R'],
  [-20, 700, 'fw'], [-300, 760, 'L'], [100, 850, 'fw'], [-250, 900, 'L'], [380, 720, 'OB'], [50, 780, 'fw'], [-60, 860, 'fw'],
];
const NFW = SHOTS.filter(s => s[2] === 'fw').length; // 9 / 14
STAT_REEL({
  n: 1, sector: 'Off the tee',
  hook: { fr: '9 fairways sur 14 : *bonne* ou *mauvaise* nouvelle ?', en: '9 fairways out of 14: *good* or *bad* news?' },
  hookBig: '9/14',
  name: { fr: ['FAIRWAYS', 'TOUCHÉS'], en: ['FAIRWAYS', 'HIT'] },
  def: { fr: 'Part des départs dont le lie d’arrivée est le *fairway.* Le rough est aussi séparé *à gauche* et *à droite.*',
         en: 'Share of tee shots finishing on the *fairway.* Rough is also split *left* and *right.*' },
  formula: { fr: ['FAIRWAYS ÷ DÉPARTS', 'PAR 4 · PAR 5 SÉPARÉS'], en: ['FAIRWAYS ÷ TEE SHOTS', 'PAR 4 · PAR 5 SPLIT'] },
  viz(u, a) {
    const cx = 540; corridor(cx, 560, 1000, 300, 380, a, { rough: 150 });
    text(tr({ fr: 'ROUGH G.', en: 'L. ROUGH' }), cx - 330, 600, 20, { font: MONO, weight: 600, color: COL.amber, track: 2, align: 'center', alpha: a * .8 });
    text(tr({ fr: 'ROUGH D.', en: 'R. ROUGH' }), cx + 330, 600, 20, { font: MONO, weight: 600, color: COL.amber, track: 2, align: 'center', alpha: a * .8 });
    dot(cx, 1180, 9, COL.fg, a); text('TEE', cx, 1225, 20, { font: MONO, weight: 600, color: COL.muted, align: 'center', track: 3, alpha: a });
    let hit = 0;
    SHOTS.forEach(([dx, y, lie], i) => { const ti = .4 + i * .32, p = eOutCubic(seg(u, ti, ti + .45)); if (p <= 0) return;
      const x = cx + dx * p, yy = lerp(1180, y, p), col = lie === 'fw' ? COL.em2 : lie === 'OB' ? COL.red : COL.amber;
      if (p < 1) { line(cx, 1180, x, yy, hexA(col, .5), 2, a * (1 - p) + .15); ball(x, yy, 9, a); }
      else { dot(x, y, 11, col, a, 18); if (lie === 'fw') hit++; } });
    const done = seg(u, 4.9, 5.4);
    ratioBlock(90, 1440, hit, 14, 1, a * seg(u, .6, 1), { label: tr({ fr: 'fairways touchés', en: 'fairways hit' }) });
    const r = life(u, 5.3, 8.6);
    chip(tr({ fr: 'GAUCHE 21 %', en: 'LEFT 21 %' }), 620, 1300, r * done, { color: COL.amber, size: 24 });
    chip(tr({ fr: 'DROITE 7 %', en: 'RIGHT 7 %' }), 620, 1385, r * done, { color: COL.amber, size: 24 });
    chip('OB 7 %', 620, 1470, r * done, { color: COL.red2, size: 24 });
  },
  meaning: {
    fr: ['La stat de *précision* au départ : combien de fois le joueur joue son 2e coup depuis le fairway.',
         'Mais un fairway manqué de 2 m n’est pas un drive dans les arbres : le *strokes gained* mesure ce que ça coûte vraiment.',
         'Le côté du raté (*gauche / droite*) oriente le travail : on corrige une tendance, pas une moyenne.'],
    en: ['The *accuracy* stat off the tee: how often the player hits their 2nd shot from the fairway.',
         'But missing by 2 yards is not a drive in the trees: *strokes gained* measures what it really costs.',
         'The miss side (*left / right*) points the work: you fix a pattern, not an average.'],
  },
});
