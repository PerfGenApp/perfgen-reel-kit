/* Reel — longitudinal tracking: "Exercices scorés" (Best, Moyenne, Progression ≥ 2 sessions) + "Axe prioritaire"
   (coach picks one stat or exercise + a context; coach and player see Max / Moyenne + the curve). */
const SESS = [5, 6, 6, 7, 6, 8, 9, 9, 7, 6, 5, 6, 7, 8, 9];   // a putting challenge, /10, over 15 sessions
const MONTHS = { fr: ['JANV', 'MARS', 'MAI', 'JUIL', 'SEPT'], en: ['JAN', 'MAR', 'MAY', 'JUL', 'SEP'] };
REEL({
  dur: 40, endAt: 34.6, cues: [5.6, 13.6, 22.4, 30.4], label: tr({ fr: 'SUIVI DANS LE TEMPS', en: 'TRACKING OVER TIME' }),
  draw(t) {
    /* hook */
    if (t < 5.6) {
      kicker(tr({ fr: 'SUIVI DANS LE TEMPS', en: 'TRACKING OVER TIME' }), 90, 480, life(t, .3, 5.3));
      para(tr({ fr: 'Ce qui marchait il y a six mois ? *Personne ne s’en souvient.*', en: 'What worked six months ago? *Nobody remembers.*' }), 90, 640, { size: 68, t0: .5, t, out: 5.1, weight: 700, maxW: 900, lh: 1.18, stagger: .06 });
      kinetic(tr({ fr: 'PERFGEN, SI.', en: 'PERFGEN DOES.' }), 90, 1150, 130, 2.6, t, { out: 5.0, accent: 7 });
    }
    /* scored exercises */
    if (t > 5.5 && t < 13.7) {
      const ti = title(tr({ fr: ['EXERCICES', 'SCORÉS'], en: ['SCORED', 'EXERCISES'] }), 90, 450, 120, 5.7, t, { out: 13.0 });
      const a = life(t, 6.2, 13.4); card(70, 640, 940, 820, a);
      text(tr({ fr: 'DÉFI PUTTING 2 M · 10 BALLES', en: 'PUTTING CHALLENGE 6 FT · 10 BALLS' }), 110, 710, 24, { font: MONO, weight: 600, color: COL.em2, track: 2, alpha: a });
      tile(110, 750, 420, 'BEST', '9 / 10', a * seg(t, 6.8, 7.2), { color: COL.em2 });
      tile(550, 750, 420, tr({ fr: 'MOYENNE', en: 'AVERAGE' }), fr(SESS.reduce((x, y) => x + y) / SESS.length, 1), a * seg(t, 7.1, 7.5));
      text(tr({ fr: 'PROGRESSION', en: 'PROGRESSION' }), 110, 970, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a });
      lineChart(120, 1000, 840, 330, SESS, eInOutCubic(seg(t, 7.4, 11.4)), a, { min: 3, max: 10 });
      tr(MONTHS).forEach((m, i) => text(m, 120 + i * 210, 1380, 20, { font: MONO, weight: 600, color: COL.muted, align: i === 0 ? 'left' : i === 4 ? 'right' : 'center', alpha: a }));
      text(tr({ fr: 'Dès 2 séances, la courbe se trace.', en: 'From 2 sessions on, the curve draws itself.' }), 90, 1540, 38, { weight: 500, color: COL.soft, alpha: life(t, 11.0, 13.3) });
    }
    /* find what worked */
    if (t > 13.5 && t < 22.5) {
      title(tr({ fr: ['RETROUVER', 'CE QUI MARCHAIT'], en: ['FIND WHAT', 'WORKED'] }), 90, 450, 120, 13.7, t, { out: 21.8 });
      const a = life(t, 14.0, 22.2);
      const pts = lineChart(120, 760, 840, 360, SESS, 1, a, { min: 3, max: 10, from: 14 });
      const hl = life(t, 14.8, 22.2); if (hl > 0) { const x0 = pts[5][0] - 30, x1 = pts[7][0] + 30;
        ctx.save(); ctx.globalAlpha = hl * .9; ctx.fillStyle = 'rgba(52,211,153,.12)'; ctx.fillRect(x0, 740, (x1 - x0) * eOutExpo(seg(t, 14.8, 15.6)), 400); ctx.restore();
        text(tr({ fr: 'LE PIC : MAI – JUIN', en: 'THE PEAK: MAY – JUNE' }), x0, 725, 22, { font: MONO, weight: 600, color: COL.em2, track: 2, alpha: hl }); }
      const c = life(t, 16.2, 22.2); card(70, 1190, 940, 230, c, { accent: COL.em2 });
      text(tr({ fr: 'CE QUI ÉTAIT AU PROGRAMME', en: 'WHAT WAS ON THE PROGRAM' }), 110, 1250, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: c });
      para(tr({ fr: 'Routine pré-putt + *30 putts à 2 m*, 3 fois par semaine.', en: 'Pre-putt routine + *30 putts from 6 ft*, 3 times a week.' }), 110, 1320, { size: 42, maxW: 860, t0: 16.4, t, out: 22.0 });
      const r = seg(t, 18.6, 21.6); if (r > 0) { lineChart(120, 760, 840, 360, SESS, 1, a, { min: 3, max: 10, from: 10, color: COL.em3, dots: false }); }
      para(tr({ fr: 'On y revient. *La courbe repart.*', en: 'Go back to it. *The curve climbs again.*' }), 90, 1540, { size: 44, t0: 18.8, t, out: 22.0 });
    }
    /* priority focus */
    if (t > 22.3 && t < 30.5) {
      kicker(tr({ fr: 'COACH + JOUEUR · MÊME COURBE', en: 'COACH + PLAYER · SAME CURVE' }), 90, 380, life(t, 22.5, 30.1), { size: 20 });
      title(tr({ fr: ['AXE', 'PRIORITAIRE'], en: ['PRIORITY', 'FOCUS'] }), 90, 520, 130, 22.5, t, { out: 29.8 });
      const a = life(t, 23.2, 30.2);
      chip(tr({ fr: 'STATISTIQUE · GREENS EN RÉGULATION', en: 'STAT · GREENS IN REGULATION' }), 90, 790, a * seg(t, 23.4, 23.8), { size: 24 });
      chip(tr({ fr: 'CONTEXTE · ENTRAÎNEMENT', en: 'CONTEXT · TRAINING' }), 90, 880, a * seg(t, 23.8, 24.2), { size: 24, color: COL.sky });
      tile(90, 960, 440, 'MAX', '72 %', a * seg(t, 24.3, 24.7), { color: COL.em2 });
      tile(550, 960, 440, tr({ fr: 'MOYENNE', en: 'AVERAGE' }), '58 %', a * seg(t, 24.6, 25.0));
      lineChart(110, 1170, 860, 260, [44, 50, 48, 55, 53, 60, 58, 64, 61, 66, 72, 69], eInOutCubic(seg(t, 24.8, 28.4)), a, { min: 35, max: 80 });
      text(tr({ fr: '12 SÉANCES', en: '12 SESSIONS' }), 970, 1475, 20, { font: MONO, weight: 600, color: COL.muted, align: 'right', alpha: a });
      para(tr({ fr: 'Une stat ou un exercice, un contexte : *un seul cap*, suivi séance après séance.', en: 'One stat or one exercise, one context: *a single goal*, tracked session after session.' }), 90, 1560, { size: 38, t0: 25.6, t, out: 30.0, maxW: 900, color: COL.soft, weight: 500 });
    }
    /* message */
    if (t > 30.3 && t < 34.7) {
      title(tr({ fr: ['LA MÉMOIRE', 'DE L’ENTRAÎNEMENT'], en: ['YOUR TRAINING', 'MEMORY'] }), 90, 820, 130, 30.5, t, { out: 34.2 });
      para(tr({ fr: 'Pour revenir à *ce qui marche.*', en: 'So you can get back to *what works.*' }), 90, 1130, { size: 54, t0: 31.4, t, out: 34.2 });
    }
    endCard(t, 34.6);
  },
});
