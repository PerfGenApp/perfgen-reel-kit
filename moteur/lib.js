/* PerfGen reel engine — 1080×1920 vertical, deterministic canvas renderer.
   A reel is a script (reels/<id>.js) calling REEL({ dur, label, cues, draw(t) }).
   Everything is a pure function of t, so the offline renderer can step frames. */
const W = 1080, H = 1920;
const LANG = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fr';
const tr = (o) => (o && typeof o === 'object' && 'fr' in o) ? o[LANG] : o; // pick the reel language
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const COL = { bg: '#0A0A0A', surf: '#111111', el: '#1A1A1A', line: '#27272A', fg: '#FAFAFA', soft: '#D4D4D8', muted: '#8A8A93',
  em: '#10B981', em2: '#34D399', em3: '#A7F3D0', amber: '#F59E0B', red: '#EF4444', red2: '#F87171', sky: '#38BDF8', violet: '#A78BFA' };
const DISPLAY = "'Saira', 'Arial Narrow', Impact, sans-serif";
const SANS = "'Geist', 'Inter', system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, Menlo, monospace";
// Stories/Reels UI covers roughly the top 230 px and bottom 330 px: content lives between.
const SAFE = { top: 250, bottom: 1590, left: 80, right: 1000 };

/* ---------- math & easing ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const eInExpo = t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10);
const eInOutCubic = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eOutCubic = t => 1 - Math.pow(1 - t, 3);
const eInCubic = t => t * t * t;
const eInOutQuint = t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2;
const eOutBack = (t, s = 1.8) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const bez = (p0, p1, p2, p3, t) => { const u = 1 - t;
  return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
// in/out envelope for an element living on [t0, t1]
const life = (t, t0, t1, i = .45, o = .35) => seg(t, t0, t0 + i) * (1 - seg(t, t1 - o, t1));
const fr = (v, d = 0) => { const s = v.toFixed(d).replace('-', '−'); return LANG === 'fr' ? s.replace('.', ',') : s; };
const sgn = (v, d = 2) => (v > 0 ? '+' : '') + fr(v, d);

/* ---------- assets ---------- */
const grain = document.createElement('canvas'); grain.width = grain.height = 256;
{ const g = grain.getContext('2d'), id = g.createImageData(256, 256), r = rng(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i+1] = id.data[i+2] = v; id.data[i+3] = 20; }
  g.putImageData(id, 0, 0); }

/* ---------- primitives ---------- */
function glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow() { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function setFont(size, { font = SANS, weight = 600, italic = false, track = 0 } = {}) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${track}px`; }
function text(s, x, y, size, { font = SANS, weight = 600, italic = false, color = COL.fg, align = 'left', base = 'alphabetic', track = 0, alpha = 1 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  setFont(size, { font, weight, italic, track }); ctx.fillText(s, x, y); ctx.restore(); }
function measureText(s, size, opts) { ctx.save(); setFont(size, opts); const w = ctx.measureText(s).width; ctx.restore(); return w; }
function ball(x, y, r, a = 1, halo = 36) { if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5); g.addColorStop(0, 'rgba(52,211,153,.5)'); g.addColorStop(1, 'rgba(52,211,153,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 7); ctx.fill();
  glow('rgba(255,255,255,.9)', halo); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); noGlow(); ctx.restore(); }
function dot(x, y, r, color, a = 1, halo = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; if (halo) glow(color, halo);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function ring(x, y, r, w, color, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function line(x0, y0, x1, y1, color, w = 2, a = 1, dash) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = w;
  if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }

/* ---------- typography ---------- */
// per-letter kinetic display line (Saira italic 900): letters rise through a mask
function kinetic(word, x, y, size, t0, t, { stagger = .035, dur = .55, out = 999, outDur = .35, color = COL.fg, accent = 0, align = 'left', accentColor = COL.em2 } = {}) {
  ctx.save(); setFont(size, { font: DISPLAY, weight: 900, italic: true });
  const total = ctx.measureText(word).width;
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const top = y - size * .9, bottom = y + size * .2;
  ctx.beginPath(); ctx.rect(0, top, W, bottom - top); ctx.clip();
  [...word].forEach((ch, i) => {
    const w = ctx.measureText(ch).width;
    const p = eOutExpo(seg(t, t0 + i * stagger, t0 + i * stagger + dur));
    const q = eInExpo(seg(t, out + i * stagger * .4, out + i * stagger * .4 + outDur));
    const dy = (1 - p) * size * 1.1 - q * size * 1.1;
    if (p > 0 && q < 1) { ctx.save(); ctx.translate(cx + w / 2, y + dy); ctx.rotate((1 - p) * .12 - q * .08); ctx.translate(-w / 2, 0);
      ctx.fillStyle = i < accent ? accentColor : color; ctx.textBaseline = 'alphabetic'; ctx.fillText(ch, 0, 0); ctx.restore(); }
    cx += w;
  });
  ctx.restore();
  return total;
}
// stacked kinetic lines, auto-fit to maxW
function title(lines, x, y, size, t0, t, { lh = .98, out = 999, align = 'left', maxW = 920, accent = 1, color = COL.fg, lineDelay = .1 } = {}) {
  const fit = Math.min(size, ...lines.map(l => size * maxW / Math.max(1, measureText(l, size, { font: DISPLAY, weight: 900, italic: true }))));
  lines.forEach((l, i) => kinetic(l, x, y + i * fit * lh, fit, t0 + i * lineDelay, t, { out: out + i * .05, align, accent: i === 0 ? accent : 0, color }));
  return { size: fit, bottom: y + (lines.length - 1) * fit * lh + fit * .2 };
}
// mono kicker label with a pulsing emerald dot
function kicker(s, x, y, a, { color = COL.em2, size = 22, align = 'left' } = {}) {
  if (a <= 0) return; const w = measureText(s, size, { font: MONO, weight: 600, track: 4 });
  const x0 = align === 'center' ? x - (w + 30) / 2 : x;
  dot(x0 + 7, y - size * .35, 6, color, a, 14);
  text(s, x0 + 30, y, size, { font: MONO, weight: 600, color, track: 4, alpha: a });
}
// rich text: *emerald*, _muted_, ~red~ ; word-by-word reveal with wrap
// words break on plain spaces only, so a no-break space (U+00A0) keeps "14 %" together
function tokens(str) { const out = []; const re = /([(«“"]?\*[^*]+\*[^ \n*]*|[(«“"]?_[^_]+_[^ \n_]*|[(«“"]?~[^~]+~[^ \n~]*|[^ \n]+)/g; let m;
  while ((m = re.exec(str))) { let s = m[0], lead = ''; if (/^[(«“"]/.test(s) && s.length > 1 && '*_~'.includes(s[1])) { lead = s[0]; s = s.slice(1); }
    const k = s[0], close = s.indexOf(k, 1);
    if ((k === '*' || k === '_' || k === '~') && close > 1) { const ws = s.slice(1, close).split(/ +/); ws[ws.length - 1] += s.slice(close + 1); ws[0] = lead + ws[0];
      ws.forEach(w => out.push({ w, c: k })); }
    else out.push({ w: lead + s, c: '' }); } return out; }
function para(str, x, y, { size = 46, maxW = 920, lh = 1.28, t0 = 0, t = 99, out = 999, color = COL.fg, weight = 600, font = SANS, align = 'left', stagger = .045, alpha = 1, colors = {} } = {}) {
  const tk = tokens(str); ctx.save(); setFont(size, { font, weight }); const space = ctx.measureText(' ').width;
  const lines = [[]]; let lw = 0;
  tk.forEach(o => { o.width = ctx.measureText(o.w).width; const cur = lines[lines.length - 1];
    if (cur.length && lw + space + o.width > maxW) { lines.push([o]); lw = o.width; } else { cur.push(o); lw += (cur.length > 1 ? space : 0) + o.width; } });
  const C = { '*': COL.em2, '_': COL.muted, '~': COL.red2, '': color, ...colors };
  let k = 0; const oa = 1 - seg(t, out, out + .35);
  lines.forEach((ln, li) => { const wsum = ln.reduce((a, o) => a + o.width, 0) + space * (ln.length - 1);
    let cx = align === 'center' ? x - wsum / 2 : x; const yy = y + li * size * lh;
    ln.forEach(o => { const p = eOutCubic(seg(t, t0 + k * stagger, t0 + k * stagger + .4)); k++;
      if (p > 0 && oa > 0) { ctx.globalAlpha = p * oa * alpha; ctx.fillStyle = C[o.c]; ctx.fillText(o.w, cx, yy + (1 - p) * 18); }
      cx += o.width + space; }); });
  ctx.restore();
  return y + (lines.length - 1) * size * lh + size * .35; // baseline-ish bottom
}
function paraHeight(str, { size = 46, maxW = 920, lh = 1.28, font = SANS, weight = 600 } = {}) {
  const tk = tokens(str); ctx.save(); setFont(size, { font, weight }); const space = ctx.measureText(' ').width; let n = 1, lw = 0, first = true;
  tk.forEach(o => { const w = ctx.measureText(o.w).width; if (!first && lw + space + w > maxW) { n++; lw = w; } else { lw += (first ? 0 : space) + w; } first = false; });
  ctx.restore(); return n * size * lh; }

/* ---------- UI blocks ---------- */
function card(x, y, w, h, a, { r = 28, fill = 'rgba(17,17,17,.88)', stroke = 'rgba(250,250,250,.10)', glowA = .22, accent } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  ctx.save(); ctx.shadowColor = `rgba(16,185,129,${glowA})`; ctx.shadowBlur = 70; ctx.shadowOffsetY = 20; rr(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  rr(x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
  if (accent) { ctx.save(); rr(x, y, w, h, r); ctx.clip(); ctx.fillStyle = accent; ctx.fillRect(x, y, 6, h); ctx.restore(); }
  ctx.restore(); }
function chip(s, x, y, a, { color = COL.em2, size = 22, fill = true, align = 'left' } = {}) {
  if (a <= 0) return 0; const w = measureText(s, size, { font: MONO, weight: 600, track: 2 }) + 40, h = size + 26;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= a; rr(x0, y - h / 2, w, h, h / 2);
  ctx.fillStyle = fill ? hexA(color, .12) : 'transparent'; ctx.fill(); ctx.strokeStyle = hexA(color, .55); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore(); text(s, x0 + 20, y + size * .36, size, { font: MONO, weight: 600, color, track: 2, alpha: a }); return w; }
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
// big number that counts up, with optional unit
function bigNumber(v, x, y, size, a, { dec = 0, unit = '', color = COL.fg, unitColor = COL.em2, align = 'left', sign = false, font = DISPLAY } = {}) {
  if (a <= 0) return; const s = sign ? sgn(v, dec) : fr(v, dec);
  ctx.save(); ctx.globalAlpha *= a; setFont(size, { font, weight: 900, italic: font === DISPLAY });
  const w = ctx.measureText(s).width; setFont(size * .42, { font: DISPLAY, weight: 800 }); const uw = unit ? ctx.measureText(unit).width + size * .08 : 0;
  const x0 = align === 'center' ? x - (w + uw) / 2 : align === 'right' ? x - w - uw : x;
  setFont(size, { font, weight: 900, italic: font === DISPLAY }); ctx.fillStyle = color; glow(hexA(color === COL.fg ? COL.em : color, .35), 40); ctx.fillText(s, x0, y); noGlow();
  if (unit) { setFont(size * .42, { font: DISPLAY, weight: 800 }); ctx.fillStyle = unitColor; ctx.fillText(unit, x0 + w + size * .08, y); }
  ctx.restore(); }
// donut gauge 0..1
function gauge(cx, cy, r, v, a, { w = 26, color = COL.em2, track = 'rgba(250,250,250,.08)' } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineWidth = w;
  ctx.strokeStyle = track; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  if (v > 0) { ctx.strokeStyle = color; glow(hexA(color, .6), 30); ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); ctx.stroke(); }
  ctx.restore(); }
// horizontal bar row
function barRow(x, y, w, h, v, a, { label = '', value = '', color = COL.em2, labelSize = 28 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(250,250,250,.06)'; ctx.fill();
  if (v > 0) { rr(x, y, Math.max(h, w * v), h, h / 2); ctx.fillStyle = color; glow(hexA(color, .5), 24); ctx.fill(); noGlow(); }
  ctx.restore();
  if (label) text(label, x, y - 16, labelSize, { font: MONO, weight: 600, color: COL.soft, track: 1, alpha: a });
  if (value) text(value, x + w, y - 16, labelSize, { font: MONO, weight: 600, color: COL.fg, align: 'right', alpha: a }); }
function arrowTo(x0, y0, x1, y1, color, a, w = 3) { if (a <= 0) return; line(x0, y0, x1, y1, color, w, a);
  const ang = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.translate(x1, y1); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -9); ctx.lineTo(-18, 9); ctx.closePath(); ctx.fill(); ctx.restore(); }

/* ---------- recurring sections ---------- */
// "DÉFINITION" style labelled card with a paragraph; returns card bottom
function infoCard(t, { t0, t1, y, label, body, size = 44, color = COL.em2, x = 70, w = 940, pad = 52, accent = true }) {
  const a = life(t, t0, t1, .4, .35); if (a <= 0) return y;
  const h = pad * 2 + 46 + paraHeight(body, { size, maxW: w - pad * 2 });
  const rise = (1 - eOutExpo(seg(t, t0, t0 + .6))) * 50;
  ctx.save(); ctx.translate(0, rise);
  card(x, y, w, h, a, { accent: accent ? color : undefined });
  kicker(label, x + pad, y + pad + 14, a, { color });
  para(body, x + pad, y + pad + 46 + size, { size, maxW: w - pad * 2, t0: t0 + .2, t, out: t1 - .35, stagger: .03 });
  ctx.restore(); return y + h; }
// bullet points revealed one by one
function bullets(t, { t0, t1, x = 90, y, items, size = 42, gap = 34, every = .9, maxW = 860, color = COL.fg }) {
  let yy = y; items.forEach((s, i) => { const ti = t0 + i * every; const a = life(t, ti, t1, .35, .35);
    if (a > 0) { ctx.save(); ctx.translate((1 - eOutExpo(seg(t, ti, ti + .5))) * -40, 0);
      dot(x + 10, yy + size * .55 - size * .35, 9, COL.em2, a, 18);
      para(s, x + 46, yy + size * .55, { size, maxW, t0: ti, t, out: t1 - .35, stagger: .025, color }); ctx.restore(); }
    yy += paraHeight(s, { size, maxW }) + gap; }); return yy; }

/* ---------- chrome, backdrop, post ---------- */
let REELDEF = null;
function backdrop(t) {
  ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .38, H * .7);
  g.addColorStop(0, 'rgba(16,185,129,.10)'); g.addColorStop(1, 'rgba(16,185,129,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(250,250,250,.13)'; const off = (t * 18) % 60;
  for (let y = -60; y < H + 60; y += 60) for (let x = -60; x < W + 60; x += 60) ctx.fillRect(x + off * .4, y + off, 2, 2);
}
function chrome(t, label, dur) {
  const e = REELDEF.endAt ?? dur - 5.6; const a = seg(t, .1, .6) * (1 - seg(t, e - .3, e + .2)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * .55; ctx.strokeStyle = COL.fg; ctx.lineWidth = 2; const m = 50, L = 32;
  [[m, 200, 1, 1], [W - m, 200, -1, 1], [m, H - 250, 1, -1], [W - m, H - 250, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke(); });
  ctx.restore();
  text('PERFGEN GOLF', 92, 248, 18, { font: MONO, weight: 600, color: COL.muted, track: 4, alpha: a });
  // a long label tightens its letter spacing (then its size) rather than run into the brand
  if (label) { const room = W - 92 - (92 + measureText('PERFGEN GOLF', 18, { font: MONO, weight: 600, track: 4 }) + 40);
    let size = 18, track = 4; while (track > 1 && measureText(label, size, { font: MONO, weight: 600, track }) > room) track -= .5;
    while (size > 14 && measureText(label, size, { font: MONO, weight: 600, track }) > room) size -= 1;
    text(label, W - 92, 248, size, { font: MONO, weight: 600, color: COL.em2, track, align: 'right', alpha: a }); }
  // progress hairline along the bottom frame
  const p = clamp(t / e); ctx.save(); ctx.globalAlpha = a * .6; ctx.fillStyle = 'rgba(250,250,250,.1)'; ctx.fillRect(92, H - 262, W - 184, 2);
  ctx.fillStyle = COL.em2; ctx.fillRect(92, H - 262, (W - 184) * p, 2); ctx.restore();
}
function post(t, frame, dur) {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; const ox = (frame * 97) % 256, oy = (frame * 57) % 256;
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
  const fi = 1 - seg(t, 0, .3); if (fi > 0) { ctx.fillStyle = `rgba(0,0,0,${fi})`; ctx.fillRect(0, 0, W, H); }
  const fo = seg(t, dur - .35, dur); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
// short white flash + chroma on cuts
function flash(t, at, dur = .12) { const f = seg(t, at, at + dur); if (f <= 0 || f >= 1) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(52,211,153,${.18 * (1 - f)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

/* ---------- end card: the logo sequence of the 2026-09 feature videos (demo engine logoScene) ----------
   square draws on, P + swoosh wiped in, the ball arcs in and pops, wordmark tracking collapses, tagline, url */
const mark = new Image(); mark.src = 'mark.png';   // P + swoosh only (square and ball are animated)
// rounded square left open at the top-right corner, where the ball sits (as in the brand mark)
function openFrame(x0, y0, w, h, r) { const e = r * .35; ctx.beginPath();
  ctx.moveTo(x0 + w, y0 + r + e); ctx.lineTo(x0 + w, y0 + h - r); ctx.arc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x0 + r, y0 + h); ctx.arc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI); ctx.lineTo(x0, y0 + r);
  ctx.arc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI); ctx.lineTo(x0 + w - r - e, y0);
  return 2 * (w - 2 * r) + 2 * (h - 2 * r) - 2 * e + 1.5 * Math.PI * r; }
// closed: draw the full rounded square, as in brand-mark.png (default keeps the 2026-09 demos' open corner)
function endCard(t, t0, { cta = 'perfgen.app', closed = false } = {}) {
  if (t < t0) return; const u = t - t0;
  const S = 330, x = W / 2 - S / 2, y = 640, sk = S / 512;
  const sq = eInOutCubic(seg(u, .35, 1.05)); if (sq > 0) { const x0 = x + 11.5 * sk, y0 = y + 55.5 * sk, w = 440 * sk, h = 427 * sk, r = 76 * sk;
    ctx.save(); ctx.lineWidth = 15 * sk; ctx.strokeStyle = COL.em; ctx.lineCap = 'round'; const per = closed ? (rr(x0, y0, w, h, r), 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r) : openFrame(x0, y0, w, h, r); ctx.setLineDash([per * sq, per + 10]); ctx.lineDashOffset = 0; glow('rgba(16,185,129,.8)', 30); ctx.stroke(); noGlow(); ctx.restore(); }
  const wp = eInOutCubic(seg(u, .6, 1.2)); if (wp > 0 && mark.naturalWidth) { ctx.save(); ctx.beginPath(); const L = S * 1.6, px = x - S * .3 + wp * L, py = y + S * 1.3 - wp * L;
    ctx.moveTo(x - S, y + S * 2); ctx.lineTo(px - S * .4, py + S * .4 + S); ctx.lineTo(px + S * .4 + S, py + S * .4 - S); ctx.lineTo(x - S, y - S * 2); ctx.lineTo(x - S * 2, y - S); ctx.closePath(); ctx.clip(); ctx.drawImage(mark, x, y, S, S); ctx.restore(); }
  const bx = x + 391 * sk, by = y + 154 * sk, pop = seg(u, 1.2, 1.5);
  if (u > .45) { const fl = eInOutCubic(seg(u, .45, 1.2)); const px = lerp(x - 120, bx, fl), py = lerp(y + S + 80, by, fl) - Math.sin(fl * Math.PI) * 160;
    ball(px, py, 22 * sk * (1 + (eOutBack(pop, 3) - pop) * .8) * (fl >= 1 ? 1 : .7), 1); if (pop > 0 && pop < 1) ring(bx, by, 20 + eOutExpo(pop) * 200, 4 * (1 - pop) + 1, '#fff', 1 - pop); }
  const wm = eOutExpo(seg(u, 1.35, 2.0)); if (wm > 0) { ctx.save(); ctx.font = `800 84px ${DISPLAY}`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${lerp(50, 2, wm)}px`;
    const parts = [['P', COL.em2], ['ERFGEN ', COL.fg], ['GOLF', COL.em2]], tot = parts.reduce((a, [p]) => a + ctx.measureText(p).width, 0); let cx = W / 2 - tot / 2; ctx.globalAlpha = wm;
    parts.forEach(([p, c]) => { ctx.fillStyle = c; ctx.fillText(p, cx, y + S + 130); cx += ctx.measureText(p).width; }); ctx.restore();
    text('PLAN. PROGRESS. PERFORM.', W / 2, y + S + 200, 30, { font: DISPLAY, weight: 600, color: COL.muted, align: 'center', track: 9, alpha: seg(u, 1.7, 2.1) });
    if (cta) text(cta, W / 2, y + S + 330, 34, { font: MONO, weight: 600, color: COL.em2, align: 'center', track: 4, alpha: seg(u, 2.0, 2.4) }); }
}

/* ---------- reel registration + offline/live drivers ---------- */
function REEL(def) { REELDEF = def; window.DUR = def.dur; window.CUES = def.cues || []; window.ENDAT = def.endAt ?? def.dur - 5.6; }
function render(t, frame = 0) {
  const d = REELDEF; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  backdrop(t); chrome(t, d.label, d.dur);
  ctx.save(); d.draw(t); ctx.restore();
  if (d.flash !== false) (d.cues || []).forEach(c => flash(t, typeof c === 'number' ? c : c.t)); // reel opt-out: flash: false
  ctx.setTransform(1, 0, 0, 1, 0, 0); post(t, frame, d.dur); ctx.restore();
}
const acc = document.createElement('canvas'); acc.width = W; acc.height = H;
window.renderFrame = (frame, fps = 30, sub = 3, shutter = .5) => {
  const a = acc.getContext('2d'); a.globalAlpha = 1; a.clearRect(0, 0, W, H);
  for (let k = 0; k < sub; k++) { const t = (frame + (k / sub - .5) * shutter) / fps; render(clamp(t, 0, REELDEF.dur), frame);
    a.globalAlpha = 1 / (k + 1); a.drawImage(cv, 0, 0); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  return cv.toDataURL('image/jpeg', .93);
};
window.renderAt = (t) => { render(t, Math.round(t * 30)); return cv.toDataURL('image/jpeg', .9); };
