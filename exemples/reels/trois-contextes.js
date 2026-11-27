/* Reel — the 3 contexts. Context comes from the exercise's library sector (performance.ts): "evaluation" sector →
   evaluation, "tournaments" → tournament, else training ; the evaluation sector ships empty for the coach to build ;
   "Choisir les stats" (imposed on the player) ; one sg_baseline for every context. */
const CTX = [
  { k: { fr: 'ENTRAÎNEMENT', en: 'TRAINING' }, d: { fr: 'Les séances du quotidien : exercices, volumes, charge.', en: 'Day-to-day sessions: drills, volume, load.' }, c: COL.em2 },
  { k: { fr: 'ÉVALUATION', en: 'EVALUATION' }, d: { fr: 'Les tests qui situent le joueur, à intervalles réguliers.', en: 'The tests that place the player, at regular intervals.' }, c: COL.violet },
  { k: { fr: 'TOURNOI', en: 'TOURNAMENT' }, d: { fr: 'Le jeu réel, sous pression.', en: 'The real game, under pressure.' }, c: COL.amber },
];
const TESTS = { fr: ['Test 9 trous en jeu réel', 'Up & down · 10 positions', 'Putting 1 à 3 m', 'Vitesse de club'], en: ['9-hole on-course test', 'Up & down · 10 spots', 'Putting 3 to 10 ft', 'Club speed'] };
const PICK = { fr: ['SG / coup', '% scrambling', '% évite 3-putt', 'Proximité 100–125 yd'], en: ['SG / shot', 'Scrambling %', '3-putt avoidance %', 'Proximity 100–125 yd'] };
REEL({
  dur: 42.2, endAt: 36.8, cues: [5.6, 13.8, 22.6, 31.0], label: tr({ fr: '3 CONTEXTES', en: '3 CONTEXTS' }),
  draw(t) {
    if (t < 5.6) {
      kicker(tr({ fr: 'ENTRAÎNEMENT · ÉVALUATION · TOURNOI', en: 'TRAINING · EVALUATION · TOURNAMENT' }), 90, 480, life(t, .3, 5.3), { size: 20 });
      para(tr({ fr: 'Trois mondes. *Une seule mesure.*', en: 'Three worlds. *One measure.*' }), 90, 640, { size: 78, t0: .5, t, out: 5.1, weight: 700, maxW: 900, lh: 1.15, stagger: .08 });
      CTX.forEach((c, i) => chip(tr(c.k), 90, 1000 + i * 100, life(t, 1.8 + i * .35, 5.3), { size: 30, color: c.c }));
    }
    if (t > 5.5 && t < 13.9) {
      title(tr({ fr: ['3 CONTEXTES'], en: ['3 CONTEXTS'] }), 90, 450, 130, 5.7, t, { out: 13.2 });
      CTX.forEach((c, i) => { const ti = 6.3 + i * .5, a = life(t, ti, 13.5), y = 560 + i * 260;
        ctx.save(); ctx.translate((1 - eOutExpo(seg(t, ti, ti + .6))) * 120, 0);
        card(70, y, 940, 220, a, { accent: c.c }); text(tr(c.k), 120, y + 70, 30, { font: MONO, weight: 600, color: c.c, track: 4, alpha: a });
        para(tr(c.d), 120, y + 140, { size: 40, maxW: 840, t0: ti + .2, t, out: 13.3, weight: 500 }); ctx.restore(); });
      para(tr({ fr: 'Chaque exercice appartient à un contexte : *toutes les stats se filtrent* par contexte.', en: 'Every drill belongs to a context: *every stat can be filtered* by context.' }), 90, 1400, { size: 40, t0: 8.6, t, out: 13.3, maxW: 900, color: COL.soft, weight: 500 });
    }
    if (t > 13.7 && t < 22.7) {
      title(tr({ fr: ['L’ÉVALUATION,', 'VOTRE IDENTITÉ'], en: ['EVALUATION,', 'YOUR IDENTITY'] }), 90, 450, 120, 13.9, t, { out: 22.0 });
      para(tr({ fr: 'La structure construit *ses propres tests* et choisit *les stats imposées* au joueur.', en: 'The academy builds *its own tests* and picks *the stats imposed* on the player.' }), 90, 650, { size: 42, t0: 14.5, t, out: 22.2, maxW: 900, weight: 500 });
      const a = life(t, 15.6, 22.4);
      text(tr({ fr: 'SECTEUR ÉVALUATION · EXEMPLES', en: 'EVALUATION SECTOR · EXAMPLES' }), 90, 820, 20, { font: MONO, weight: 600, color: COL.violet, track: 3, alpha: a });
      tr(TESTS).forEach((s, i) => { const ti = 15.8 + i * .4, ra = life(t, ti, 22.4); card(70, 850 + i * 110, 470, 90, ra, { accent: COL.violet, glowA: .1 });
        text(s, 100, 905 + i * 110, 28, { weight: 600, alpha: ra }); });
      text(tr({ fr: 'STATS IMPOSÉES', en: 'IMPOSED STATS' }), 580, 820, 20, { font: MONO, weight: 600, color: COL.em2, track: 3, alpha: a });
      tr(PICK).forEach((s, i) => { const ti = 17.4 + i * .4, ra = life(t, ti, 22.4); chip(`✓ ${s}`, 580, 895 + i * 110, ra, { size: 22 }); });
      const l1 = tr({ fr: 'VOS TESTS. VOS STATS.', en: 'YOUR TESTS. YOUR STATS.' }), l2 = tr({ fr: 'VOS CONVICTIONS.', en: 'YOUR CONVICTIONS.' });
      const fz = Math.min(82, 82 * 900 / measureText(l1, 82, { font: DISPLAY, weight: 900, italic: true }));
      kinetic(l1, 90, 1400, fz, 19.2, t, { out: 22.0, accent: 0 });
      kinetic(l2, 90, 1400 + fz * 1.05, fz, 19.6, t, { out: 22.0, accent: 99 });
    }
    if (t > 22.5 && t < 31.1) {
      title(tr({ fr: ['UNE SEULE', 'MESURE'], en: ['ONE', 'MEASURE'] }), 90, 450, 130, 22.7, t, { out: 30.4 });
      const a = life(t, 23.4, 30.8); text(tr({ fr: 'PUTTING · SG / COUP', en: 'PUTTING · SG / SHOT' }), 90, 680, 22, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a });
      const V = [.07, .02, -.05];
      CTX.forEach((c, i) => { const ti = 23.6 + i * .45, ra = life(t, ti, 30.8), x = 90 + i * 310, y = 720;
        ctx.save(); ctx.translate(0, (1 - eOutExpo(seg(t, ti, ti + .6))) * 80); card(x, y, 280, 300, ra, { accent: c.c });
        text(tr(c.k), x + 28, y + 62, 19, { font: MONO, weight: 600, color: c.c, track: 2, alpha: ra });
        text(sgn(V[i] * eOutExpo(seg(t, ti + .2, ti + 1.1)), 2), x + 28, y + 190, 86, { font: DISPLAY, weight: 900, italic: true, color: V[i] >= 0 ? COL.fg : COL.red2, alpha: ra }); ctx.restore(); });
      const la = life(t, 25.6, 30.8); line(90, 1080, 90 + 900 * eInOutCubic(seg(t, 25.6, 26.6)), 1080, COL.em2, 3, la);
      text(tr({ fr: 'MÊME RÉFÉRENCE PGA TOUR DANS LES 3 CONTEXTES', en: 'SAME PGA TOUR BENCHMARK IN ALL 3 CONTEXTS' }), 90, 1125, 20, { font: MONO, weight: 600, color: COL.em2, track: 2, alpha: la * seg(t, 26.2, 26.7) });
      para(tr({ fr: 'Ce qui tient à l’entraînement *tient-il en tournoi ?* On le voit, en coups.', en: 'Does what holds in practice *hold in competition?* You see it, in strokes.' }), 90, 1260, { size: 46, t0: 26.8, t, out: 30.6, maxW: 900 });
    }
    if (t > 30.9 && t < 36.9) {
      title(tr({ fr: ['DU PRACTICE', 'AU TOURNOI'], en: ['FROM PRACTICE', 'TO COMPETITION'] }), 90, 820, 130, 31.1, t, { out: 36.3 });
      para(tr({ fr: 'Entraînement, évaluation et tournoi, *jugés avec la même règle.*', en: 'Training, evaluation and tournament, *judged by the same rule.*' }), 90, 1130, { size: 50, t0: 32.0, t, out: 36.3, maxW: 900 });
    }
    endCard(t, 36.8);
  },
});
