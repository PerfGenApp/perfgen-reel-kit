/* Reel — Strokes gained par coup (flagship indicator). Numbers from the app's
   Broadie/PGA baseline (supabase/seed.sql, PCHIP): fairway 150 m → 3.00,
   green 3 m → 1.60 (FR, metric) ; fairway 164 yd → 3.00, green 10 ft → 1.61 (EN). */
const M = LANG === 'fr'
  ? { start: '150 m · fairway', end: '3 m · green', eStart: 3.00, eEnd: 1.60, sg: .40, putt: '3 m', puttE: 1.60, puttSg: .60 }
  : { start: '164 yd · fairway', end: '10 ft · green', eStart: 3.00, eEnd: 1.61, sg: .39, putt: '10 ft', puttE: 1.61, puttSg: .61 };
const T = {
  kick: { fr: 'STROKES GAINED · PAR COUP', en: 'STROKES GAINED · PER SHOT' },
  quote1: { fr: '« Chaque fois que je sors le *putter,*', en: '“Every time I pull out the *putter,*' },
  quote2: { fr: 'je gagne en moyenne' , en: 'I gain on average' },
  quote3: { fr: 'coup sur la référence. »', en: 'strokes on the benchmark.”' },
  t1: { fr: ['CHAQUE COUP', 'A UNE VALEUR'], en: ['EVERY SHOT', 'HAS A VALUE'] },
  ref: { fr: 'Référence : le nombre de coups moyen d’un *joueur du PGA Tour* pour finir le trou, depuis chaque position.',
         en: 'Benchmark: the average number of strokes a *PGA Tour player* needs to hole out from each position.' },
  expect: { fr: 'ATTENDU', en: 'EXPECTED' },
  strokes: { fr: 'coups', en: 'strokes' },
  formulaK: { fr: 'LE CALCUL', en: 'THE MATH' },
  formula: { fr: ['attendu avant', 'attendu après', '1 coup joué'], en: ['expected before', 'expected after', '1 shot played'] },
  gained: { fr: 'Ce coup a fait *gagner {v} coup* sur la référence.', en: 'This shot *gained {v} strokes* on the benchmark.' },
  putt: { fr: 'Putt de {d} rentré', en: '{d} putt holed' },
  t2: { fr: ['SG / COUP'], en: ['SG / SHOT'] },
  avg: { fr: 'La moyenne de tous les coups, *par secteur* ou *par club* : la stat devient une phrase.',
         en: 'The average over every shot, *by sector* or *by club*: the stat becomes a sentence.' },
  example: { fr: 'EXEMPLE · JOUEUR FICTIF', en: 'EXAMPLE · FICTIONAL PLAYER' },
  where: { fr: 'Il sait *où il gagne* et *où il perd*, en coups.', en: 'They know *where they gain* and *where they lose*, in strokes.' },
  t3: { fr: ['UNE SEULE', 'ÉCHELLE'], en: ['ONE', 'SCALE'] },
  ctx: { fr: ['ENTRAÎNEMENT', 'ÉVALUATION', 'TOURNOI'], en: ['TRAINING', 'EVALUATION', 'TOURNAMENT'] },
  putterSg: { fr: 'PUTTER · SG / COUP', en: 'PUTTER · SG / SHOT' },
  same: { fr: 'La même référence partout : on compare enfin *ce qui se travaille* avec *ce qui se joue.*',
          en: 'The same benchmark everywhere: at last, compare *what you practise* with *what you play.*' },
  pioneer: { fr: 'PIONNIERS DE L’ANALYSE HARMONISÉE', en: 'PIONEERING HARMONISED ANALYSIS' },
  end: { fr: 'Le strokes gained, coup par coup.', en: 'Strokes gained, shot by shot.' },
};
const L = k => tr(T[k]);
const SECT = [
  { n: 'Off the tee', v: -.05 }, { n: 'Approach', v: .02 }, { n: 'Around the green', v: -.03 }, { n: 'Putting', v: .07 },
];
const CTXV = [.07, .04, -.02];

REEL({
  dur: 44, endAt: 38.4, label: tr({ fr: 'SG · PAR COUP', en: 'SG · PER SHOT' }), cues: [5.6, 13.6, 21.4, 29.4, 38.4],
  draw(t) {
    /* 1 · hook (0 – 5.4) */
    if (t < 5.6) {
      kicker(L('kick'), 90, 470, life(t, .3, 5.2));
      const qb = para(L('quote1'), 90, 600, { size: 54, t0: .5, t, out: 5.0, weight: 600, maxW: 930 });
      para(L('quote2'), 90, qb + 62, { size: 54, t0: 1.0, t, out: 5.0, weight: 600, color: COL.soft });
      const n = eOutExpo(seg(t, 1.5, 2.6));
      bigNumber(.07 * n, 90, qb + 380, 330, life(t, 1.4, 5.3), { dec: 2, sign: true, color: COL.em2, unit: '' });
      para(L('quote3'), 90, qb + 500, { size: 54, t0: 2.4, t, out: 5.0, weight: 600, color: COL.soft });
      // putter swing line + rolling ball into a cup
      const ra = life(t, 2.9, 5.3); if (ra > 0) {
        const cupX = 900, y = 1380; line(120, y + 26, 980, y + 26, 'rgba(250,250,250,.12)', 2, ra);
        ctx.save(); ctx.globalAlpha = ra; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(cupX, y + 24, 30, 9, 0, 0, 7); ctx.fill(); ctx.restore();
        ring(cupX, y + 24, 34, 2, COL.em2, ra * .6);
        const roll = eOutCubic(seg(t, 3.0, 4.3)); const bx = lerp(160, cupX, roll), by = y + (roll > .97 ? lerp(0, 30, seg(t, 4.25, 4.4)) : 0);
        if (t < 4.45) ball(bx, by, 13, ra);
        const pop = seg(t, 4.35, 4.9); if (pop > 0 && pop < 1) ring(cupX, y + 20, 20 + eOutExpo(pop) * 160, 3, COL.em2, 1 - pop);
      }
    }

    /* 2 · every shot has a value (5.6 – 13.4) */
    if (t > 5.5 && t < 13.6) {
      title(L('t1'), 90, 430, 120, 5.7, t, { out: 13.0 });
      para(L('ref'), 90, 640, { size: 40, t0: 6.6, t, out: 13.1, maxW: 900, color: COL.soft, weight: 500 });
      const a = life(t, 6.3, 13.3);
      // green + pin
      const gx = 600, gy = 960, pinX = 640, pinY = 930;
      ctx.save(); ctx.globalAlpha = a; const gg = ctx.createRadialGradient(gx, gy, 10, gx, gy, 190); gg.addColorStop(0, 'rgba(16,185,129,.35)'); gg.addColorStop(1, 'rgba(16,185,129,.06)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(gx, gy, 230, 130, -.15, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(52,211,153,.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      line(pinX, pinY, pinX, pinY - 130, COL.fg, 3, a); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = COL.red; ctx.beginPath(); ctx.moveTo(pinX, pinY - 130); ctx.lineTo(pinX + 56, pinY - 112); ctx.lineTo(pinX, pinY - 94); ctx.fill(); ctx.restore();
      dot(pinX, pinY, 7, '#000', a);
      // fairway strip
      ctx.save(); ctx.globalAlpha = a * .5; ctx.fillStyle = 'rgba(16,185,129,.12)'; ctx.beginPath(); ctx.moveTo(380, 1580); ctx.lineTo(720, 1580); ctx.lineTo(680, 1090); ctx.lineTo(520, 1090); ctx.closePath(); ctx.fill(); ctx.restore();
      const p0 = [470, 1470], p3 = [pinX - 70, pinY + 24];
      const fl = eInOutCubic(seg(t, 8.6, 9.9));
      // start state
      const sA = life(t, 6.6, 13.3);
      if (fl <= 0) ball(p0[0], p0[1], 13, sA);
      callTag(p0[0] + 50, p0[1] - 10, M.start, L('expect'), M.eStart, sA * (1 - seg(t, 9.6, 9.9) * .45), 1, 6.9, t);
      if (fl > 0) { const pts = []; for (let i = 0; i <= 60; i++) pts.push(bez(p0, [380, 1100], [520, 880], p3, i / 60 * fl));
        ctx.save(); ctx.lineCap = 'round'; glow(COL.em, 24); for (let i = 1; i < pts.length; i++) { const k = i / pts.length; ctx.globalAlpha = k * a; ctx.strokeStyle = COL.em2; ctx.lineWidth = 2 + 7 * k;
          ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke(); } noGlow(); ctx.restore();
        ball(...pts[pts.length - 1], 12, a); }
      callTag(p3[0] - 40, p3[1] + 150, M.end, L('expect'), M.eEnd, life(t, 10.0, 13.3), -1, 10.1, t);
    }

    /* 3 · the math (13.6 – 21.2) */
    if (t > 13.5 && t < 21.4) {
      const a = life(t, 13.7, 21.2);
      kicker(L('formulaK'), 90, 470, a);
      text('SG', 90, 640, 150, { font: DISPLAY, weight: 900, italic: true, color: COL.em2, alpha: a });
      text('=', 300, 640, 120, { font: DISPLAY, weight: 800, color: COL.muted, alpha: a });
      const f = L('formula');
      const rows = [[M.eStart, f[0], ''], [M.eEnd, f[1], '−'], [1, f[2], '−']];
      rows.forEach(([v, lab, op], i) => { const ti = 14.2 + i * .55, ra = life(t, ti, 21.2), y = 800 + i * 150;
        ctx.save(); ctx.translate((1 - eOutExpo(seg(t, ti, ti + .5))) * 60, 0);
        text(op, 90, y, 90, { font: DISPLAY, weight: 800, color: COL.muted, alpha: ra });
        text(v === 1 ? '1' : fr(v, 2), 170, y, 110, { font: DISPLAY, weight: 900, italic: true, alpha: ra });
        text(lab.toUpperCase(), 470, y - 30, 26, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: ra }); ctx.restore(); });
      const ra = life(t, 16.0, 21.2); line(90, 1150, 990, 1150, 'rgba(250,250,250,.25)', 2, ra);
      bigNumber(M.sg * eOutExpo(seg(t, 16.1, 16.9)), 90, 1320, 160, ra, { dec: 2, sign: true, color: COL.em2 });
      para(tr(T.gained).replace('{v}', fr(M.sg, 2)), 90, 1430, { size: 42, t0: 16.6, t, out: 21.0, maxW: 900 });
      // putt micro-example
      const pa = life(t, 18.3, 21.2); if (pa > 0) { card(580, 1190, 410, 150, pa, { accent: COL.em2 });
        text(tr(T.putt).replace('{d}', M.putt).toUpperCase(), 610, 1242, 22, { font: MONO, weight: 600, color: COL.soft, track: 2, alpha: pa });
        text(`${fr(M.puttE, 2)} − 0 − 1 =`, 610, 1302, 32, { font: SANS, weight: 600, color: COL.fg, alpha: pa });
        text(sgn(M.puttSg, 2), 965, 1305, 44, { font: DISPLAY, weight: 900, italic: true, color: COL.em2, align: 'right', alpha: pa }); }
    }

    /* 4 · SG per shot by sector (21.4 – 29.2) */
    if (t > 21.3 && t < 29.4) {
      title(L('t2'), 90, 470, 150, 21.5, t, { out: 28.9, accent: 2 });
      para(L('avg'), 90, 570, { size: 44, t0: 21.9, t, out: 28.9, maxW: 900, color: COL.soft, weight: 500 });
      const a = life(t, 22.6, 29.2); text(L('example'), 90, 790, 20, { font: MONO, weight: 600, color: COL.muted, track: 3, alpha: a });
      const cx = 560, scale = 4200; line(cx, 830, cx, 1380, 'rgba(250,250,250,.25)', 2, a);
      text('0', cx, 1420, 22, { font: MONO, weight: 600, color: COL.muted, align: 'center', alpha: a });
      SECT.forEach((s, i) => { const ti = 23.0 + i * .35, ra = life(t, ti, 29.2), y = 880 + i * 130, g = eOutExpo(seg(t, ti + .1, ti + .9));
        const isPutt = i === 3, w = s.v * scale * g, col = s.v >= 0 ? COL.em2 : COL.red2;
        text(s.n.toUpperCase(), s.v >= 0 ? cx + 14 : cx - 14, y - 12, 22, { font: MONO, weight: 600, color: isPutt ? COL.fg : COL.soft, track: 2, align: s.v >= 0 ? 'left' : 'right', alpha: ra });
        ctx.save(); ctx.globalAlpha = ra; rr(Math.min(cx, cx + w), y, Math.abs(w), 50, 10); ctx.fillStyle = col; glow(hexA(col, .5), isPutt ? 40 : 16); ctx.fill(); noGlow(); ctx.restore();
        text(sgn(s.v * g, 2), s.v >= 0 ? cx + w + 18 : cx + w - 18, y + 38, 38, { font: DISPLAY, weight: 900, italic: true, color: col, align: s.v >= 0 ? 'left' : 'right', alpha: ra });
        if (isPutt) ring(cx + w + 70, y + 25, 60 + 10 * Math.sin(t * 6), 2, COL.em2, ra * seg(t, 24.6, 25.0) * .7); });
      para(L('where'), 90, 1500, { size: 46, t0: 25.4, t, out: 29.0, maxW: 900 });
    }

    /* 5 · one scale: training / evaluation / tournament (29.4 – 38.2) */
    if (t > 29.3 && t < 38.4) {
      kicker(L('pioneer'), 90, 380, life(t, 29.5, 38.1), { size: 20 });
      title(L('t3'), 90, 520, 140, 29.6, t, { out: 37.8 });
      const a = life(t, 30.4, 38.1); text(L('putterSg'), 90, 760, 22, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a });
      tr(T.ctx).forEach((c, i) => { const ti = 30.6 + i * .45, ra = life(t, ti, 38.1), x = 90 + i * 310, y = 800;
        ctx.save(); ctx.translate(0, (1 - eOutExpo(seg(t, ti, ti + .6))) * 80);
        card(x, y, 280, 330, ra, { accent: COL.em2 });
        text(c, x + 30, y + 64, 20, { font: MONO, weight: 600, color: COL.em2, track: 2, alpha: ra });
        const v = CTXV[i] * eOutExpo(seg(t, ti + .2, ti + 1.1));
        text(sgn(v, 2), x + 30, y + 190, 92, { font: DISPLAY, weight: 900, italic: true, color: CTXV[i] >= 0 ? COL.fg : COL.red2, alpha: ra });
        const bw = 220 * Math.abs(v) / .08; ctx.save(); ctx.globalAlpha = ra; rr(x + 30, y + 250, 220, 16, 8); ctx.fillStyle = 'rgba(250,250,250,.07)'; ctx.fill();
        rr(x + 30, y + 250, Math.max(16, bw), 16, 8); ctx.fillStyle = CTXV[i] >= 0 ? COL.em2 : COL.red2; ctx.fill(); ctx.restore();
        ctx.restore(); });
      // linking line: same benchmark under all three
      const la = life(t, 32.2, 38.1); if (la > 0) { const g = eInOutCubic(seg(t, 32.2, 33.2)); line(90, 1180, 90 + 900 * g, 1180, COL.em2, 3, la);
        text(tr({ fr: 'MÊME RÉFÉRENCE PGA TOUR', en: 'SAME PGA TOUR BENCHMARK' }), 90, 1225, 22, { font: MONO, weight: 600, color: COL.em2, track: 3, alpha: la * seg(t, 32.8, 33.3) }); }
      para(L('same'), 90, 1330, { size: 46, t0: 33.4, t, out: 37.9, maxW: 900 });
    }

    /* 6 · end card */
    endCard(t, 38.4);
  },
});

// position tag: small mono label + "EXPECTED  x.xx strokes"
function callTag(x, y, where, lab, v, a, side, t0, t) {
  if (a <= 0) return; const n = v * eOutExpo(seg(t, t0, t0 + .8));
  const al = side > 0 ? 'left' : 'right';
  text(where.toUpperCase(), x, y - 46, 22, { font: MONO, weight: 600, color: COL.soft, track: 2, align: al, alpha: a });
  text(lab, x, y, 20, { font: MONO, weight: 600, color: COL.muted, track: 3, align: al, alpha: a });
  text(`${fr(n, 2)} ${L('strokes')}`, x, y + 56, 52, { font: DISPLAY, weight: 900, italic: true, color: COL.fg, align: al, alpha: a });
}
