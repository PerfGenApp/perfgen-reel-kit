/* Reel — load vs intensity in the planner (training-load.ts): load = planned shots + planned minutes, intensity =
   minutes per shot (N/A when no shots). Annual planner (AnnualGantt.tsx): a "Load" row of daily bars coloured
   Light ≤80 / Medium ≤160 / Heavy ≤260 / Very heavy >260, an "Intensity" curve, phases above; cancelled sessions
   don't count (D011). EN only. */
const LEVEL = c => c <= 0 ? null : c <= 80 ? COL.em2 : c <= 160 ? COL.amber : c <= 260 ? COL.red2 : COL.red;
const SESS = [
  { name: 'SESSION A', what: 'Block practice · range', shots: 120, min: 60 },
  { name: 'SESSION B', what: '9 holes on course', shots: 40, min: 140 },
];
// five weeks of planned days: [shots, minutes] (0 = rest), one cancelled day
const DAYS = [[60, 30], [0, 0], [40, 60], [90, 45], [0, 0], [120, 60], [0, 0],
  [70, 40], [30, 90], [0, 0], [80, 50], [40, 140], [0, 0], [0, 0],
  [100, 60], [50, 70], [0, 0], [130, 75], [60, 40], [40, 150], [0, 0],
  [20, 60], [0, 0], [30, 50], [0, 0], [25, 120], [0, 0], [0, 0],
  [80, 40], [60, 60], [0, 0], [110, 70], [40, 140], [0, 0], [0, 0]];
const CANCELLED = 15;
const PHASES = [['FOUNDATION', 0, 14, COL.red2], ['SPECIFIC', 14, 21, '#FACC15'], ['RECOVERY', 21, 28, COL.sky], ['COMPETITION', 28, 35, COL.em]];
function sessionCard(s, x, y, w, t, t0, a) {
  if (a <= 0) return; const load = s.shots + s.min, int = s.min / s.shots;
  card(x, y, w, 640, a, { glowA: .14 });
  text(s.name, x + 36, y + 70, 24, { font: MONO, weight: 600, color: COL.em2, track: 3, alpha: a });
  text(s.what, x + 36, y + 112, 26, { weight: 500, color: COL.soft, alpha: a });
  const p = eOutCubic(seg(t, t0 + .5, t0 + 1.6));
  text(`${Math.round(s.shots * p)} shots`, x + 36, y + 186, 34, { weight: 600, alpha: a });
  text(`${Math.round(s.min * p)} min`, x + 36, y + 232, 34, { weight: 600, alpha: a });
  const b = seg(t, t0 + 1.7, t0 + 2.0);
  text('LOAD', x + 36, y + 310, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a * b });
  text(String(Math.round(load * eOutCubic(seg(t, t0 + 1.7, t0 + 2.6)))), x + 36, y + 390, 76, { font: DISPLAY, weight: 900, italic: true, alpha: a * b });
  chip('HEAVY', x + w - 36, y + 362, a * seg(t, t0 + 2.6, t0 + 2.9), { size: 20, color: COL.red2, align: 'right' });
  const c = seg(t, t0 + 3.0, t0 + 3.3);
  text('INTENSITY', x + 36, y + 470, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a * c });
  text(fr(int * eOutCubic(seg(t, t0 + 3.0, t0 + 3.9)), 1), x + 36, y + 550, 76, { font: DISPLAY, weight: 900, italic: true, color: COL.em2, alpha: a * c });
  text('min / shot', x + 36 + measureText(fr(int, 1), 76, { font: DISPLAY, weight: 900, italic: true }) + 16, y + 550, 24, { font: MONO, weight: 600, color: COL.muted, alpha: a * c });
}
function planner(t, t0, a) {
  if (a <= 0) return; const x0 = 250, x1 = 1000, n = DAYS.length, dw = (x1 - x0) / n, p = eInOutCubic(seg(t, t0 + .4, t0 + 4.4)), shown = p * n;
  const rows = { phases: 690, sessions: 760, load: 1010, int: 1220 };
  [['PHASES', rows.phases], ['SESSIONS', rows.sessions], ['LOAD', rows.load - 50], ['INTENSITY', rows.int - 60]].forEach(([l, y]) =>
    text(l, 90, y + 8, 20, { font: MONO, weight: 600, color: COL.soft, track: 3, alpha: a }));
  [rows.sessions + 40, rows.load + 20].forEach(y => line(90, y, x1, y, 'rgba(250,250,250,.08)', 1, a));
  PHASES.forEach(([nm, d0, d1, c]) => { const w = clamp(shown - d0, 0, d1 - d0) * dw; if (w <= 0) return;
    ctx.save(); ctx.globalAlpha = a; rr(x0 + d0 * dw + 2, rows.phases - 20, Math.max(4, w - 4), 40, 10); ctx.fillStyle = hexA(c, .3); ctx.fill(); ctx.strokeStyle = hexA(c, .8); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    if (w > 90) text(nm, x0 + d0 * dw + 14, rows.phases + 8, 16, { font: MONO, weight: 600, color: COL.fg, track: 2, alpha: a }); });
  const maxC = 260, maxI = 4, pts = [];
  DAYS.forEach(([s, m], i) => { if (i > shown) return; const x = x0 + i * dw + dw / 2, k = clamp(shown - i);
    if (s + m > 0) { const cancelled = i === CANCELLED;
      dot(x, rows.sessions, 9, cancelled ? COL.muted : COL.em2, a * k);
      if (cancelled) { line(x - 12, rows.sessions - 12, x + 12, rows.sessions + 12, COL.red2, 3, a * k); }
      else { const c = s + m, h = Math.min(1, c / maxC) * 140 * eOutCubic(k); ctx.save(); ctx.globalAlpha = a; rr(x - dw * .32, rows.load - h, dw * .64, h, 3); ctx.fillStyle = LEVEL(c); ctx.fill(); ctx.restore(); } }
    const iv = s > 0 && i !== CANCELLED ? m / s : 0; pts.push([x, rows.int + 50 - Math.min(1, iv / maxI) * 150]); });
  if (pts.length > 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = COL.em2; ctx.lineWidth = 4; ctx.lineJoin = 'round'; glow(hexA(COL.em, .6), 16);
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); ctx.restore(); }
  [['LIGHT', COL.em2], ['MEDIUM', COL.amber], ['HEAVY', COL.red2], ['VERY HEAVY', COL.red]].reduce((x, [l, c], j) => {
    const la = a * seg(t, t0 + 1 + j * .2, t0 + 1.3 + j * .2); dot(x + 8, 1342, 8, c, la); text(l, x + 24, 1350, 18, { font: MONO, weight: 600, color: COL.soft, track: 2, alpha: la });
    return x + 44 + measureText(l, 18, { font: MONO, weight: 600, track: 2 }); }, 90);
  const tip = seg(t, t0 + 4.6, t0 + 5.0); if (tip > 0) { const i = 11, x = x0 + i * dw + dw / 2;
    card(x - 160, 786, 320, 64, a * tip, { glowA: .2, r: 16 }); text('Load 180 · intensity 3.5', x, 828, 22, { weight: 600, align: 'center', alpha: a * tip });
    line(x, 850, x, 1010 - 180 / 260 * 140, COL.fg, 2, a * tip * .6); }
}
REEL({
  dur: 40, endAt: 34.6, cues: [5.6, 13.4, 22.4, 30.4], label: 'LOAD & INTENSITY',
  draw(t) {
    /* hook */
    if (t < 5.6) {
      kicker('TRAINING LOAD', 90, 480, life(t, .3, 5.3));
      para('Two sessions. *Same load.* Not the same work at all.', 90, 640, { size: 70, t0: .5, t, out: 5.1, weight: 700, maxW: 900, lh: 1.16, stagger: .06 });
      [0, 1].forEach(i => { const a = life(t, 1.8 + i * .2, 5.1), h = 420 * eOutExpo(seg(t, 1.9 + i * .2, 2.9 + i * .2));
        ctx.save(); ctx.globalAlpha = a; rr(250 + i * 380, 1500 - h, 200, h, 18); ctx.fillStyle = hexA(COL.red2, .75); glow(hexA(COL.red2, .5), 30); ctx.fill(); ctx.restore();
        text(i ? 'B' : 'A', 350 + i * 380, 1560, 40, { font: DISPLAY, weight: 900, italic: true, align: 'center', alpha: a }); });
      text('?', 540, 1300, 160, { font: DISPLAY, weight: 900, italic: true, color: COL.em2, align: 'center', alpha: life(t, 3.2, 5.1) });
    }
    /* definitions */
    if (t > 5.5 && t < 13.5) {
      const ti = title(['LOAD &', 'INTENSITY'], 90, 470, 128, 5.7, t, { out: 12.8 });
      const cb = infoCard(t, { t0: 6.3, t1: 13.2, y: ti.bottom + 70, label: 'PERFGEN DEFINITION', size: 42,
        body: '*Load* = planned shots + planned minutes. *Intensity* = minutes per shot. No shots planned: intensity shows _N/A_, never a false zero.' });
      chip('LOAD = SHOTS + MINUTES', 90, cb + 90, life(t, 8.2, 13.2), { size: 26 });
      chip('INTENSITY = MINUTES ÷ SHOTS', 90, cb + 174, life(t, 8.5, 13.2), { size: 26 });
    }
    /* example */
    if (t > 13.3 && t < 22.5) {
      kicker('EXAMPLE · FICTIONAL PLAYER', 90, 400, life(t, 13.5, 22.2), { color: COL.muted, size: 20 });
      sessionCard(SESS[0], 70, 480, 460, t, 13.6, life(t, 13.6, 22.2));
      sessionCard(SESS[1], 550, 480, 460, t, 14.0, life(t, 14.0, 22.2));
      para('Same load. *7 times the time per shot.* Volume on one side, quality on the other.', 90, 1260, { size: 44, t0: 18.6, t, out: 22.0, maxW: 900 });
    }
    /* planner */
    if (t > 22.3 && t < 30.5) {
      title(['IN THE', 'PLANNER'], 90, 470, 120, 22.5, t, { out: 29.8 });
      planner(t, 22.8, life(t, 22.8, 30.2));
      para('Day by day, all season. _Cancelled sessions don’t count._', 90, 1470, { size: 38, t0: 25.8, t, out: 30.0, maxW: 900, weight: 500 });
    }
    /* message */
    if (t > 30.3 && t < 34.7) {
      title(['VOLUME', 'AND QUALITY.'], 90, 820, 140, 30.5, t, { out: 34.2 });
      para('Plan *both*, week after week.', 90, 1130, { size: 54, t0: 31.4, t, out: 34.2 });
    }
    endCard(t, 34.6);
  },
});
