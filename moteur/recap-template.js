/* Player tournament recap reel, 50 s — TEMPLATE: gen-recap.py copies it to reels/<id>.js with the DATA block filled.
   Every figure comes from the app's own SG engine over his captured shots (read-only export →
   gen-pq3.py writes the DATA block below): SG per sector (7 capture sectors, wedging = 30–120 m band),
   SG / shot per sector and day, approach dispersion by flag position (tap-on-target, metres, pad ±20 m),
   putting conversion (summarizePutting buckets), wedging dispersion by distance (pad ±12 m). */
const D = /*DATA*/{}/*END*/;
const toPar = v => v === 0 ? tr({ fr: 'PAR', en: 'E' }) : (v > 0 ? '+' : '') + fr(v);
const SECT_NAME = {
  off_the_tee: { fr: 'le départ', en: 'off the tee' }, approach: { fr: 'l’approche', en: 'approach' }, wedging: { fr: 'le wedging', en: 'wedging' },
  lay_up: { fr: 'le lay up', en: 'lay-ups' }, recovery: { fr: 'les recoveries', en: 'recoveries' }, around_the_green: { fr: 'le jeu autour du green', en: 'around the green' },
  putting: { fr: 'le putting', en: 'putting' } };
const WORDS = { fr: ['', '', 'deux', 'trois', 'quatre', 'cinq'], en: ['', '', 'two', 'three', 'four', 'five'] };
const threePuttTxt = (n, caps) => { const w = tr(WORDS)[n] || String(n);
  const s = n === 0 ? tr({ fr: 'aucun 3-putts', en: 'no three-putts' }) : n === 1 ? tr({ fr: 'un seul 3-putts', en: 'only one three-putt' }) : tr({ fr: `${caps ? n : w} 3-putts`, en: `${caps ? n : w} three-putts` });
  return caps ? s.toUpperCase().replace('UN SEUL', '1 SEUL').replace('ONLY ONE', 'ONLY 1') : s; };
// the most telling miss of a pin group (ties: side first for left/right pins, depth first for back/front pins); null when nothing stands out
const domOf = (key, g) => { const order = key === 'left' || key === 'right' ? ['right', 'left', 'short', 'long'] : ['short', 'long', 'right', 'left'];
  const d = order.reduce((b, x) => (g[x] > g[b] ? x : b), order[0]); return g[d] > 50 ? d : null; };
const C = [4.2, 10.4, 17.0, 25.4, 31.6, 38.4], END = 44.4;
const T = {
  label: { fr: `${D.name} · ${D.player.join(' ')}`.toUpperCase(), en: `${D.name} · ${D.player.join(' ')}`.toUpperCase() },
  kick: { fr: 'RETOUR RAPIDE', en: 'QUICK RECAP' },
  rounds: { fr: `${D.days} tours · *${D.strokes} coups* · ${toPar(D.toPar)}`, en: `${D.days} rounds · *${D.strokes} strokes* · ${toPar(D.toPar)}` },
  sgKick: { fr: `STROKES GAINED · ${D.days} TOURS · RÉF. PGA TOUR`, en: `STROKES GAINED · ${D.days} ROUNDS · PGA TOUR BENCHMARK` },
  sgTitle: { fr: 'SG TOTAL PAR SECTEUR', en: 'TOTAL SG BY SECTOR' },
  shots: { fr: 'coups', en: 'shots' },
  shot: { fr: 'coup', en: 'shot' },
  sgNote: { fr: '_La somme des SG de chaque coup, secteur par secteur._', en: '_Every shot’s SG, added up sector by sector._' },
  dayKick: { fr: 'SG / COUP · JOUR PAR JOUR', en: 'SG / SHOT · DAY BY DAY' },
  dayTitle: { fr: ['SG PAR COUP', 'JOUR PAR JOUR'], en: ['SG PER SHOT', 'DAY BY DAY'] },
  day: { fr: 'T', en: 'R' },
  score: { fr: 'SCORE', en: 'SCORE' },
  sgDay: { fr: 'SG TOUR', en: 'SG ROUND' },
  flagKick: { fr: `APPROCHES · ${D.flagAll.n} COUPS · DISPERSION AU DRAPEAU`, en: `APPROACH · ${D.flagAll.n} SHOTS · DISPERSION TO THE PIN` },
  flagTitle: { fr: ['SELON LE DRAPEAU'], en: ['BY PIN POSITION'] },
  fl: { fr: { left: 'DRAPEAU À GAUCHE', right: 'DRAPEAU À DROITE', long: 'DRAPEAU AU FOND', short: 'DRAPEAU DEVANT' },
        en: { left: 'PIN LEFT', right: 'PIN RIGHT', long: 'PIN BACK', short: 'PIN FRONT' } },
  side: { fr: { right: 'À DROITE', left: 'À GAUCHE', short: 'COURT', long: 'LONG' }, en: { right: 'RIGHT', left: 'LEFT', short: 'SHORT', long: 'LONG' } },
  axis: { fr: ['LONG', 'COURT', 'G', 'D'], en: ['LONG', 'SHORT', 'L', 'R'] },
  puttKick: { fr: 'PUTTING · CONVERSION PAR DISTANCE', en: 'PUTTING · CONVERSION BY DISTANCE' },
  puttTitle: { fr: ['% RENTRÉS', 'PAR DISTANCE'], en: ['HOLED %', 'BY DISTANCE'] },
  threeP: { fr: `${threePuttTxt(D.threePutts, true)} · ${D.holes} TROUS`, en: `${threePuttTxt(D.threePutts, true)} · ${D.holes} HOLES` },
  ppr: { fr: `${fr(D.puttsPerRound, 1)} PUTTS / TOUR`, en: `${fr(D.puttsPerRound, 1)} PUTTS / ROUND` },
  wKick: { fr: `WEDGING · 30–120 M · DISPERSION AU DRAPEAU`, en: `WEDGING · 30–120 M · DISPERSION TO THE PIN` },
  wTitle: { fr: ['WEDGING', 'PAR DISTANCE'], en: ['WEDGING', 'BY DISTANCE'] },
  wAvg: { fr: 'm du trou en moyenne', en: 'm from the hole on average' },
  wShort: { fr: 'court', en: 'short' },
  endTitle: { fr: ['CE QU’ON', 'RETIENT'], en: ['THE', 'TAKEAWAYS'] },
};
const L = k => tr(T[k]);
const sgCol = v => v >= 0 ? COL.em2 : COL.red2;
const worstW = D.wedge.reduce((a, w) => (w.sg < a.sg ? w : a), D.wedge[0]);
const pct = r => Math.round(r.made / Math.max(1, r.att) * 100);
// pin caption: "plays the heart of the green" only when both side pins are missed toward the middle
const flagSayTxt = (() => {
  const F = D.flags, A = D.flagAll, shortSide = A.short >= A.long;
  const depthFr = shortSide ? `et laisse ~court~ (${A.short} %).` : `et finit ~long~ (${A.long} %).`;
  const depthEn = shortSide ? `and leaves it ~short~ (${A.short} %).` : `and goes ~long~ (${A.long} %).`;
  if (F.left.right >= 55 && F.right.left >= 55)
    return { fr: `Drapeau à gauche, il finit *à droite* (${F.left.right} %). À droite, *à gauche* (${F.right.left} %). Il joue le cœur du green… ${depthFr}`,
             en: `Pin left, he finishes *right* (${F.left.right} %). Pin right, *left* (${F.right.left} %). He plays the heart of the green… ${depthEn}` };
  const best = ['left', 'right', 'long', 'short'].map(k => [k, domOf(k, F[k])]).filter(([, d]) => d).sort((a, b) => F[b[0]][b[1]] - F[a[0]][a[1]])[0] || ['left', 'right'];
  const [k, d] = best;
  const side = { fr: { right: 'à droite', left: 'à gauche', short: 'court', long: 'long' }, en: { right: 'right', left: 'left', short: 'short', long: 'long' } };
  const pin = { fr: { left: 'à gauche', right: 'à droite', long: 'au fond', short: 'devant' }, en: { left: 'left', right: 'right', long: 'back', short: 'front' } };
  return { fr: `Drapeau ${pin.fr[k]} : *${F[k][d]} % ${side.fr[d]}.* Sur toutes ses approches, ${shortSide ? `~${A.short} %~ restent courtes.` : `~${A.long} %~ finissent longues.`}`,
           en: `Pin ${pin.en[k]}: *${F[k][d]} % ${side.en[d]}.* Over all his approaches, ${shortSide ? `~${A.short} %~ finish short.` : `~${A.long} %~ finish long.`}` };
})();
// takeaways: total + the two best sectors · short putts · the work (worst sector, with its detail)
const ranked = D.sectors.filter(s => s.n >= 5).slice().sort((a, b) => b.sg - a.sg);
const best2 = ranked.filter(s => s.sg > 0).slice(0, 2), worst = ranked[ranked.length - 1];
const workTxt = (() => {
  if (!worst || worst.sg >= 0) return null;
  if (worst.k === 'wedging' && worstW.sg < 0)
    return { fr: `Le chantier : ~${worstW.short} %~ de wedges courts à *${worstW.label}.*`, en: `The work: ~${worstW.short} %~ of wedges short from *${worstW.label}.*` };
  if (worst.k === 'putting') {
    // the band furthest below a tour-level make rate (rough PGA Tour figures, used only to pick the band)
    const TOUR = [88, 56, 30, 18, 10, 4];
    const w = D.putt.map((r, i) => ({ ...r, gap: pct(r) - TOUR[i] })).slice(1, 5).filter(r => r.att >= 8).sort((a, b) => a.gap - b.gap)[0];
    if (w) return { fr: `Le chantier : ~SG ${sgn(worst.sg, 2)}~ au putting avec ~${pct(w)} %~ rentrés de ${w.label.replace('–', ' à ')} ft.`,
                    en: `The work: ~SG ${sgn(worst.sg, 2)}~ in putting with ~${pct(w)} %~ holed from ${w.label.replace('–', ' to ')} ft.` };
  }
  return { fr: `Le chantier : ~SG ${sgn(worst.sg, 2)}~ sur ${worst.n} coups pour ${SECT_NAME[worst.k].fr}.`,
           en: `The work: ~SG ${sgn(worst.sg, 2)}~ over ${worst.n} shots on ${SECT_NAME[worst.k].en}.` };
})();
const bulletsTxt = {
  fr: [
    `*${sgn(D.sgTotal, 1)} SG* en ${D.days} tours${best2.length ? `, porté par ${best2.map(s => `${SECT_NAME[s.k].fr} (${sgn(s.sg, 2)})`).join(' et ')}` : ''}.`,
    `Putting : *${pct(D.putt[0])} %* rentrés de 3 à 5 ft, ${threePuttTxt(D.threePutts)}.`,
    ...(workTxt ? [workTxt.fr] : []),
  ],
  en: [
    `*${sgn(D.sgTotal, 1)} SG* over ${D.days} rounds${best2.length ? `, driven by ${best2.map(s => `${SECT_NAME[s.k].en} (${sgn(s.sg, 2)})`).join(' and ')}` : ''}.`,
    `Putting: *${pct(D.putt[0])} %* holed from 3 to 5 ft, ${threePuttTxt(D.threePutts)}.`,
    ...(workTxt ? [workTxt.en] : []),
  ],
};

// Target pad seen from above, centred on the pin: rings, axes, an optional green
// (offset toward the side the pin is not on), the shots popping in, then their mean.
function pad(x, y, s, extent, pts, t, t0, a, { green = null, statTxt = '', statCol = COL.em2, dotR = 9 } = {}) {
  if (a <= 0) return; const cx = x + s / 2, cy = y + s / 2, k = (s / 2 - 14) / extent;
  ctx.save(); ctx.globalAlpha *= a;
  rr(x, y, s, s, 26); ctx.fillStyle = 'rgba(17,17,17,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(250,250,250,.10)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); rr(x, y, s, s, 26); ctx.clip();
  if (green) { const g = eOutCubic(seg(t, t0, t0 + .6)); ctx.fillStyle = hexA(COL.em, .13 * g); ctx.strokeStyle = hexA(COL.em2, .35 * g); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + green[0] * k, cy - green[1] * k, 12.5 * k, 15 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  [1 / 3, 2 / 3, 1].forEach(f => ring(cx, cy, f * (s / 2 - 14), 1, 'rgba(250,250,250,.12)', 1));
  line(x + 14, cy, x + s - 14, cy, 'rgba(250,250,250,.14)', 1); line(cx, y + 14, cx, y + s - 14, 'rgba(250,250,250,.14)', 1);
  const ax = L('axis'); [[ax[0], statTxt ? cx - 14 : cx, y + 34, statTxt ? 'right' : 'center'], [ax[1], cx, y + s - 16, 'center'], [ax[2], x + 18, cy + 7, 'left'], [ax[3], x + s - 18, cy + 7, 'right']]
    .forEach(([s2, xx, yy, al]) => text(s2, xx, yy, 17, { font: MONO, weight: 600, color: COL.muted, align: al, track: 2 }));
  // the pin
  line(cx, cy, cx, cy - 46, '#fff', 3); ctx.fillStyle = COL.amber; ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.lineTo(cx + 26, cy - 38); ctx.lineTo(cx, cy - 30); ctx.fill();
  dot(cx, cy, 5, '#fff', 1);
  pts.forEach(([px, py], i) => { const ti = t0 + .35 + i * Math.min(.05, 1.3 / pts.length), p = seg(t, ti, ti + .3); if (p <= 0) return;
    const r = dotR * (1 + (eOutBack(p, 3) - p) * .9); dot(cx + clamp(px, -extent, extent) * k, cy - clamp(py, -extent, extent) * k, r, COL.em2, .85, 14); });
  ctx.restore();
  const m = eOutExpo(seg(t, t0 + 1.9, t0 + 2.5)); if (m > 0 && pts.length) {
    const mx = cx + st(pts, 0) * k * m, my = cy - st(pts, 1) * k * m;
    line(cx, cy, mx, my, '#fff', 3, m); ring(mx, my, 15, 4, '#fff', m); }
  ctx.restore();
  if (statTxt) text(statTxt, x + s - 20, y + 40, 26, { font: DISPLAY, weight: 900, italic: true, color: statCol, align: 'right', alpha: a * seg(t, t0 + 2.2, t0 + 2.6) });
}
const st = (pts, j) => pts.reduce((a, p) => a + p[j], 0) / pts.length;

REEL({
  dur: 50, endAt: END, cues: C, flash: false, label: L('label'),
  draw(t) {
    /* 1 · hook: the player, the rounds */
    if (t < C[0]) {
      kicker(L('kick'), 90, 400, life(t, .3, C[0] - .3));
      // the event as the title (last line in emerald), then the player
      const ev = (D.event || [D.name]).map(w => w.toUpperCase());
      const evFit = title(ev.slice(0, -1).length ? ev.slice(0, -1) : ev, 90, 515, 80, .35, t, { out: C[0] - .5, accent: ev.length > 1 ? 0 : 99 });
      if (ev.length > 1) title(ev.slice(-1), 90, 515 + (ev.length - 1) * evFit.size * .98, evFit.size, .35 + .1 * (ev.length - 1), t, { out: C[0] - .45, accent: 99 });
      title([D.player.join(' ').toUpperCase()], 90, 830, 150, .7, t, { out: C[0] - .5, accent: 0 });
      const n = D.rounds.length, gap = 18, w = (900 - gap * (n - 1)) / n;
      D.rounds.forEach((r, i) => { const t0 = 1.3 + i * .12, p = eOutBack(seg(t, t0, t0 + .45), 2), a = life(t, t0, C[0] - .2); if (p <= 0) return;
        const x = 90 + i * (w + gap), y = 1010; ctx.save(); ctx.translate(x + w / 2, y + 110); ctx.scale(p, p); ctx.translate(-(x + w / 2), -(y + 110));
        card(x, y, w, 220, a, { glowA: .14 });
        text(`${L('day')}${i + 1}`, x + w / 2, y + 48, 22, { font: MONO, weight: 600, color: COL.muted, align: 'center', track: 3, alpha: a });
        text(String(r.score), x + w / 2, y + 140, 78, { font: DISPLAY, weight: 900, italic: true, align: 'center', alpha: a });
        text(toPar(r.score - r.par), x + w / 2, y + 190, 30, { font: MONO, weight: 600, color: COL.em2, align: 'center', alpha: a }); ctx.restore(); });
      para(L('rounds'), 90, 1340, { size: 52, t0: 2.2, t, out: C[0] - .4, weight: 700 });
    }

    /* 2 · total SG by sector */
    if (t > C[0] - .1 && t < C[1]) {
      const a = life(t, C[0], C[1] - .1);
      kicker(L('sgKick'), 90, 400, a, { size: 20 });
      bigNumber(D.sgTotal * eOutCubic(seg(t, C[0] + .2, C[0] + 1.4)), 90, 590, 190, a, { dec: 1, sign: true, unit: 'SG', color: COL.em2, unitColor: COL.fg });
      text(L('sgTitle'), 92, 650, 24, { font: MONO, weight: 600, color: COL.soft, track: 4, alpha: a });
      const x0 = 600, maxA = Math.max(...D.sectors.map(s => Math.abs(s.sg))), k = 270 / maxA;
      line(x0, 700, x0, 700 + D.sectors.length * 104 - 20, 'rgba(250,250,250,.25)', 2, a);
      D.sectors.forEach((s, i) => { const t0 = C[0] + .6 + i * .12, y = 700 + i * 104, ra = a * seg(t, t0, t0 + .3), p = eOutExpo(seg(t, t0 + .1, t0 + .8));
        text(s.label, 90, y + 44, 36, { font: DISPLAY, weight: 900, italic: true, alpha: ra });
        text(`${s.n} ${L(s.n > 1 ? 'shots' : 'shot')}`, 92, y + 74, 19, { font: MONO, weight: 600, color: COL.muted, track: 2, alpha: ra });
        const len = Math.abs(s.sg) * k * p, col = sgCol(s.sg);
        ctx.save(); ctx.globalAlpha = ra; rr(s.sg >= 0 ? x0 : x0 - len, y + 16, Math.max(4, len), 46, 10); ctx.fillStyle = col; glow(hexA(col, .5), 22); ctx.fill(); noGlow(); ctx.restore();
        text(sgn(s.sg * p, 2), s.sg >= 0 ? x0 + len + 16 : x0 - len - 16, y + 52, 32, { font: MONO, weight: 600, color: col, align: s.sg >= 0 ? 'left' : 'right', alpha: ra * seg(t, t0 + .3, t0 + .6) }); });
      para(L('sgNote'), 90, 1500, { size: 32, t0: C[0] + 2, t, out: C[1] - .4, weight: 500 });
    }

    /* 3 · SG per shot, sector × day */
    if (t > C[1] - .1 && t < C[2]) {
      const a = life(t, C[1], C[2] - .1);
      kicker(L('dayKick'), 90, 380, a, { size: 20 });
      const ti = title(L('dayTitle'), 90, 490, 104, C[1] + .1, t, { out: C[2] - .6 });
      const nd = D.days, gx = 330, cw = (1000 - gx) / nd, top = ti.bottom + 70, rh = 92;
      for (let d = 0; d < nd; d++) text(`${L('day')}${d + 1}`, gx + d * cw + cw / 2, top, 26, { font: MONO, weight: 600, color: COL.soft, align: 'center', track: 2, alpha: a * seg(t, C[1] + .5, C[1] + .8) });
      D.grid.forEach((row, ri) => { const y = top + 24 + ri * rh;
        text(row.label, 84, y + 56, row.label.length > 12 ? 25 : 30, { font: DISPLAY, weight: 900, italic: true, alpha: a * seg(t, C[1] + .5 + ri * .05, C[1] + .8 + ri * .05) });
        row.cells.forEach((c, d) => { const t0 = C[1] + .8 + d * .28 + ri * .04, p = eOutBack(seg(t, t0, t0 + .35), 2); if (p <= 0) return;
          const x = gx + d * cw + 6, w = cw - 12, h = rh - 12;
          ctx.save(); ctx.globalAlpha = a * clamp(p); ctx.translate(x + w / 2, y + 6 + h / 2); ctx.scale(p, p); ctx.translate(-(x + w / 2), -(y + 6 + h / 2));
          rr(x, y + 6, w, h, 14);
          if (c) { const col = sgCol(c[0]); ctx.fillStyle = hexA(col, .1 + .55 * Math.min(1, Math.abs(c[0]) / .3)); ctx.fill(); ctx.strokeStyle = hexA(col, .6); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
            text(sgn(c[0], 2), x + w / 2, y + 6 + h / 2 + 10, 28, { font: MONO, weight: 600, color: COL.fg, align: 'center', alpha: a * clamp(p) }); }
          else { ctx.fillStyle = 'rgba(250,250,250,.03)'; ctx.fill(); ctx.restore(); text('—', x + w / 2, y + 6 + h / 2 + 10, 28, { font: MONO, color: COL.muted, align: 'center', alpha: a * clamp(p) }); } }); });
      const yb = top + 24 + D.grid.length * rh + 30;
      [[L('score'), r => String(r.score), () => COL.fg], [L('sgDay'), r => sgn(r.sg, 1), r => sgCol(r.sg)]].forEach(([lab, f, cf], j) => {
        const yy = yb + j * 64, ra = a * seg(t, C[1] + 2.6 + j * .2, C[1] + 3 + j * .2);
        text(lab, 92, yy + 10, 22, { font: MONO, weight: 600, color: COL.muted, track: 3, alpha: ra });
        D.rounds.forEach((r, d) => text(f(r), gx + d * cw + cw / 2, yy + 12, 34, { font: DISPLAY, weight: 900, italic: true, color: cf(r), align: 'center', alpha: ra })); });
    }

    /* 4 · approach dispersion by pin position */
    if (t > C[2] - .1 && t < C[3]) {
      const a = life(t, C[2], C[3] - .1), say = C[3] - 3.1, dim = 1 - .7 * eInOutCubic(seg(t, say, say + .5));
      kicker(L('flagKick'), 90, 380, a, { size: 19 });
      title(L('flagTitle'), 90, 490, 96, C[2] + .1, t, { out: C[3] - .6, maxW: 900 });
      const s = 425, pos = [['left', 85, 600], ['right', 570, 600], ['long', 85, 1095], ['short', 570, 1095]];
      // green centre offset from the pin (m): the green lies on the other side of where the pin is cut
      const GREEN = { left: [8, 0], right: [-8, 0], long: [0, -9], short: [0, 9] };
      pos.forEach(([key, x, y], i) => { const g = D.flags[key], t0 = C[2] + .5 + i * .35, pa = a * seg(t, t0, t0 + .4) * dim;
        text(`${tr(T.fl)[key]} · ${g.n}`, x + 4, y - 16, 22, { font: MONO, weight: 600, color: COL.soft, track: 2, alpha: pa });
        pad(x, y + 0, s, 20, g.pts, t, t0, pa, { green: GREEN[key], statTxt: domOf(key, g) ? `${g[domOf(key, g)]} % ${tr(T.side)[domOf(key, g)]}` : '50 / 50' }); });
      const sa = life(t, say, C[3] - .1); if (sa > 0) {
        const h = 60 + paraHeight(tr(flagSayTxt), { size: 48, maxW: 820 });
        card(80, 1060 - h / 2, 920, h, sa, { accent: COL.em2, fill: 'rgba(10,10,10,.94)' });
        para(tr(flagSayTxt), 130, 1060 - h / 2 + 30 + 48, { size: 48, maxW: 820, t0: say + .15, t, out: C[3] - .4, stagger: .03 }); }
    }

    /* 5 · putting conversion table */
    if (t > C[3] - .1 && t < C[4]) {
      const a = life(t, C[3], C[4] - .1);
      kicker(L('puttKick'), 90, 380, a, { size: 20 });
      const ti = title(L('puttTitle'), 90, 490, 104, C[3] + .1, t, { out: C[4] - .6 });
      const best = D.putt.reduce((b, r, i) => (r.att && r.made / r.att > D.putt[b].made / Math.max(1, D.putt[b].att) ? i : b), 0);
      D.putt.forEach((r, i) => { const t0 = C[3] + .6 + i * .14, y = ti.bottom + 60 + i * 112, ra = a * seg(t, t0, t0 + .35), pct = r.att ? r.made / r.att : 0, p = eOutExpo(seg(t, t0 + .1, t0 + .9));
        if (i === best) card(70, y - 8, 940, 100, ra, { accent: COL.em2, glowA: .2 });
        text(`${r.label} ft`, 100, y + 58, 40, { font: DISPLAY, weight: 900, italic: true, alpha: ra });
        text(`${Math.round(r.made * p)} / ${r.att}`, 330, y + 56, 28, { font: MONO, weight: 600, color: COL.soft, alpha: ra });
        barRow(480, y + 34, 340, 22, pct * p, ra, { color: pct >= .5 ? COL.em2 : pct >= .25 ? COL.amber : COL.red2 });
        text(`${Math.round(pct * 100 * p)} %`, 990, y + 62, 46, { font: DISPLAY, weight: 900, italic: true, align: 'right', color: i === best ? COL.em2 : COL.fg, alpha: ra }); });
      const yc = ti.bottom + 60 + D.putt.length * 112 + 50;
      const w1 = chip(L('threeP'), 90, yc, life(t, C[3] + 2.2, C[4] - .15), { size: 22 });
      chip(L('ppr'), 90 + w1 + 16, yc, life(t, C[3] + 2.5, C[4] - .15), { size: 22, color: COL.soft });
    }

    /* 6 · wedging dispersion by distance */
    if (t > C[4] - .1 && t < C[5]) {
      const a = life(t, C[4], C[5] - .1);
      kicker(L('wKick'), 90, 380, a, { size: 20 });
      const ti = title(L('wTitle'), 90, 490, 104, C[4] + .1, t, { out: C[5] - .6 });
      const s = 280;
      D.wedge.forEach((w, i) => { const t0 = C[4] + .5 + i * .45, y = ti.bottom + 50 + i * (s + 26), ra = a * seg(t, t0, t0 + .4), bad = w === worstW && w.sg < 0;
        pad(90, y, s, 12, w.pts, t, t0, ra, { dotR: 8 });
        const xs = 410; text(w.label, xs, y + 62, 54, { font: DISPLAY, weight: 900, italic: true, color: bad ? COL.red2 : COL.fg, alpha: ra });
        text(`${w.n} ${L('shots')}`, xs + 2, y + 100, 20, { font: MONO, weight: 600, color: COL.muted, track: 2, alpha: ra });
        const sa = ra * seg(t, t0 + .8, t0 + 1.2);
        text(`${fr(w.dist, 1)} ${L('wAvg')}`, xs + 2, y + 158, 30, { weight: 600, color: COL.soft, alpha: sa });
        text(`${w.short} % ${L('wShort')}`, xs + 2, y + 210, 40, { font: DISPLAY, weight: 900, italic: true, color: w.short >= 60 ? (w.sg < 0 ? COL.red2 : COL.amber) : COL.fg, alpha: sa });
        text(`SG ${sgn(w.sg, 2)}`, xs + 2, y + 256, 32, { font: MONO, weight: 600, color: sgCol(w.sg), alpha: sa }); });
    }

    /* 7 · takeaways */
    if (t > C[5] - .1 && t < END + .1) {
      const ti = title(L('endTitle'), 90, 480, 128, C[5] + .1, t, { out: END - .6 });
      bullets(t, { t0: C[5] + .7, t1: END - .2, y: ti.bottom + 90, items: tr(bulletsTxt), size: 44, every: 1.4, gap: 50 });
    }
    endCard(t, END, { closed: true });
  },
});
