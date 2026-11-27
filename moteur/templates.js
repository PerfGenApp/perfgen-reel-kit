/* Shared template for the 10 "stat" reels (35 s):
   hook (0–5.4) → definition from the app (5.6–12.6) → animated example (12.8–21.6)
   → what it tells you (21.8–29.2) → end card (29.4). */
function STAT_REEL(o) {
  const C = [5.6, 12.8, 21.8], END = 29.4;
  REEL({
    dur: 35, endAt: END, cues: C,
    label: tr({ fr: `STAT ${String(o.n).padStart(2, '0')}/10`, en: `STAT ${String(o.n).padStart(2, '0')}/10` }),
    draw(t) {
      /* hook */
      if (t < C[0]) {
        kicker(`${tr({ fr: 'STAT', en: 'STAT' })} ${String(o.n).padStart(2, '0')} · ${o.sector.toUpperCase()}`, 90, 480, life(t, .3, C[0] - .3));
        para(tr(o.hook), 90, 640, { size: 68, t0: .5, t, out: C[0] - .5, weight: 700, maxW: 900, lh: 1.18, stagger: .06 });
        if (o.hookBig) outlineBig(tr(o.hookBig), 90, 1250, 300, t, 1.3, C[0] - .4);
        if (o.hookViz) o.hookViz(t, life(t, 1.2, C[0] - .3));
      }
      /* definition */
      if (t > C[0] - .1 && t < C[1]) {
        const ti = title(tr(o.name), 90, 470, 128, C[0] + .1, t, { out: C[1] - .6 });
        const cb = infoCard(t, { t0: C[0] + .7, t1: C[1] - .2, y: ti.bottom + 70, label: tr({ fr: 'DÉFINITION PERFGEN', en: 'PERFGEN DEFINITION' }), body: tr(o.def), size: 42 });
        if (o.formula) { const fa = life(t, C[0] + 2.2, C[1] - .2); const lines = [].concat(tr(o.formula));
          lines.forEach((f, i) => chip(f, 90, cb + 90 + i * 84, fa * seg(t, C[0] + 2.2 + i * .3, C[0] + 2.6 + i * .3), { size: 26 })); }
      }
      /* example */
      if (t > C[1] - .1 && t < C[2]) {
        const a = life(t, C[1], C[2] - .1);
        kicker(tr(o.vizLabel || { fr: 'EXEMPLE · JOUEUR FICTIF', en: 'EXAMPLE · FICTIONAL PLAYER' }), 90, 400, a, { color: COL.muted, size: 20 });
        o.viz(t - C[1], a, t);
      }
      /* meaning */
      if (t > C[2] - .1 && t < END + .1) {
        const ti = title(tr({ fr: ['CE QUE', 'ÇA DIT'], en: ['WHAT IT', 'TELLS YOU'] }), 90, 470, 120, C[2] + .1, t, { out: END - .6 });
        bullets(t, { t0: C[2] + .8, t1: END - .2, y: ti.bottom + 90, items: tr(o.meaning), size: 42, every: 1.5, gap: 44 });
      }
      endCard(t, END);
    },
  });
}

/* ---------- small shared visual helpers for the examples ---------- */
// huge outlined display figure that draws on, then fills with a sweep
function outlineBig(s, x, y, size, t, t0, t1) {
  const a = life(t, t0, t1, .5, .4); if (a <= 0) return; const fit = Math.min(size, size * 900 / measureText(s, size, { font: DISPLAY, weight: 900, italic: true }));
  ctx.save(); ctx.globalAlpha = a; setFont(fit, { font: DISPLAY, weight: 900, italic: true }); ctx.lineWidth = 3; ctx.strokeStyle = COL.em2; glow(hexA(COL.em, .6), 30);
  ctx.setLineDash([2400 * eOutCubic(seg(t, t0, t0 + 1.4)), 4000]); ctx.strokeText(s, x, y); ctx.setLineDash([]); noGlow();
  const f = eInOutCubic(seg(t, t0 + 1.2, t0 + 2.2)); if (f > 0) { const w = ctx.measureText(s).width; ctx.save(); ctx.beginPath(); ctx.rect(x - 20, y - fit, (w + 40) * f, fit * 1.3); ctx.clip();
    ctx.fillStyle = hexA(COL.em2, .16); ctx.fillText(s, x, y); ctx.restore(); }
  ctx.restore(); }
// fairway corridor seen from above (x0..x1 at top, wider at the bottom)
function corridor(cx, yTop, yBot, wTop, wBot, a, { rough = 120 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  const poly = (w0, w1, fill) => { ctx.beginPath(); ctx.moveTo(cx - w0 / 2, yTop); ctx.lineTo(cx + w0 / 2, yTop); ctx.lineTo(cx + w1 / 2, yBot); ctx.lineTo(cx - w1 / 2, yBot); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  poly(wTop + rough * 2, wBot + rough * 2, 'rgba(245,158,11,.06)');
  poly(wTop, wBot, 'rgba(16,185,129,.16)');
  ctx.strokeStyle = 'rgba(52,211,153,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - wTop / 2, yTop); ctx.lineTo(cx - wBot / 2, yBot); ctx.moveTo(cx + wTop / 2, yTop); ctx.lineTo(cx + wBot / 2, yBot); ctx.stroke();
  ctx.restore(); }
// counter "num / den" + big percentage
function ratioBlock(x, y, num, den, p, a, { label = '', color = COL.em2, dec = 0, unit = '%' } = {}) {
  if (a <= 0) return;
  bigNumber(num / den * 100 * p, x, y, 210, a, { dec, unit, color });
  text(`${Math.round(num * p)} / ${den}`, x + 6, y + 70, 34, { font: MONO, weight: 600, color: COL.soft, alpha: a });
  if (label) text(label.toUpperCase(), x + 6, y + 120, 22, { font: MONO, weight: 600, color: COL.muted, track: 3, alpha: a }); }
// grid of n holes, each state 'ok' | 'miss' | 'na'
function holeGrid(x, y, states, t, t0, a, { cols = 6, size = 120, gap = 22, label = (i) => String(i + 1) } = {}) {
  states.forEach((st, i) => { const r = Math.floor(i / cols), c = i % cols, ti = t0 + i * .09, p = eOutBack(seg(t, ti, ti + .4), 2);
    if (p <= 0) return; const xx = x + c * (size + gap), yy = y + r * (size + gap);
    ctx.save(); ctx.globalAlpha = a * clamp(p); ctx.translate(xx + size / 2, yy + size / 2); ctx.scale(p, p);
    rr(-size / 2, -size / 2, size, size, 22); const col = st === 'ok' ? COL.em2 : st === 'miss' ? COL.red2 : COL.muted;
    ctx.fillStyle = hexA(col, st === 'na' ? .06 : .16); ctx.fill(); ctx.strokeStyle = hexA(col, .7); ctx.lineWidth = 2; ctx.stroke();
    setFont(40, { font: DISPLAY, weight: 900, italic: true }); ctx.fillStyle = st === 'na' ? COL.muted : COL.fg; ctx.textAlign = 'center'; ctx.fillText(label(i), 0, 14);
    ctx.restore(); }); }

/* ---------- thematic-reel helpers ---------- */
// phone mock: returns the inner screen rect
function phone(x, y, w, h, a) {
  if (a <= 0) return { x: x + 22, y: y + 70, w: w - 44, h: h - 100 };
  ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(16,185,129,.25)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 24;
  rr(x, y, w, h, 64); ctx.fillStyle = '#0d0d0d'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a; rr(x, y, w, h, 64); ctx.strokeStyle = 'rgba(250,250,250,.16)'; ctx.lineWidth = 3; ctx.stroke();
  rr(x + w / 2 - 70, y + 22, 140, 30, 15); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
  text('9:41', x + 52, y + 46, 22, { font: SANS, weight: 600, color: COL.soft, alpha: a });
  return { x: x + 22, y: y + 70, w: w - 44, h: h - 100 };
}
// 5-dot meter with a label
function meter(x, y, label, v, a, { color = COL.em2, n = 5 } = {}) {
  if (a <= 0) return; text(label, x, y, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a });
  for (let i = 0; i < n; i++) { const on = i < v; dot(x + 12 + i * 34, y + 30, 11, on ? color : 'rgba(250,250,250,.12)', a, on ? 12 : 0); } }
// animated line chart; values drawn up to progress p (0..1)
function lineChart(x, y, w, h, vals, p, a, { min = 0, max = 10, color = COL.em2, from = 0, dots = true } = {}) {
  if (a <= 0) return []; const n = vals.length, X = i => x + i / (n - 1) * w, Y = v => y + h - (v - min) / (max - min) * h;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(250,250,250,.07)'; ctx.lineWidth = 1;
  for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(x, y + k * h / 4); ctx.lineTo(x + w, y + k * h / 4); ctx.stroke(); }
  const upto = from + (n - 1 - from) * p, pts = [];
  for (let i = 0; i <= Math.floor(upto); i++) pts.push([X(i), Y(vals[i])]);
  const f = upto - Math.floor(upto); if (f > 0 && Math.floor(upto) + 1 < n) { const i = Math.floor(upto); pts.push([lerp(X(i), X(i + 1), f), lerp(Y(vals[i]), Y(vals[i + 1]), f)]); }
  if (pts.length > 1) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hexA(color, .25)); g.addColorStop(1, hexA(color, 0));
    ctx.beginPath(); ctx.moveTo(pts[0][0], y + h); pts.forEach(q => ctx.lineTo(...q)); ctx.lineTo(pts[pts.length - 1][0], y + h); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineJoin = 'round'; glow(hexA(color, .6), 20); ctx.stroke(); noGlow(); }
  ctx.restore();
  if (dots) pts.forEach((q, i) => { if (i < pts.length - (f > 0 ? 1 : 0)) dot(q[0], q[1], 8, '#fff', a); });
  return vals.map((v, i) => [X(i), Y(v)]);
}
// small stat tile
function tile(x, y, w, label, value, a, { color = COL.fg, h = 150 } = {}) {
  if (a <= 0) return; card(x, y, w, h, a, { glowA: .12 });
  text(label, x + 28, y + 50, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a });
  text(value, x + 28, y + 118, 58, { font: DISPLAY, weight: 900, italic: true, color, alpha: a }); }
