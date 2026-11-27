// PerfGen reel score — the cinematic palette of the 2026-09 feature videos (taiko, boom, brass, choir,
// chugging strings, celesta blips; 120 BPM half-time, A minor), re-arranged for any reel length.
// usage: node score-reel.mjs <dur> <endAt> <cue,cue,…> <out.wav> [variant 0-3]
import fs from 'fs';
const SR = 48000, DUR = +process.argv[2], N = Math.ceil(SR * DUR);
const END_AT = +process.argv[3], CUES = (process.argv[4] || '').split(',').filter(Boolean).map(Number), VARIANT = +(process.argv[6] || 0);
const L = new Float32Array(N), R = new Float32Array(N);      // sfx + drums (never ducked)
const ML = new Float32Array(N), MR = new Float32Array(N);    // music bus (ducked by the kick)
const SL = new Float32Array(N), SRb = new Float32Array(N);   // reverb send
const DUCK = new Float32Array(N).fill(1);

let seed = 4321; const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function put(t0, len, fn, { gain = 1, pan = 0, send = .15, bus = 'fx' } = {}) {
  const s0 = Math.floor(t0 * SR), n = Math.floor(len * SR), A = bus === 'music' ? ML : L, B = bus === 'music' ? MR : R;
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n; i++) { const k = s0 + i; if (k < 0 || k >= N) continue; const v = fn(i / SR, i);
    const l = Array.isArray(v) ? v[0] : v, r = Array.isArray(v) ? v[1] : v;
    A[k] += l * gl; B[k] += r * gr; SL[k] += l * gl * send; SRb[k] += r * gr * send; }
}
class Biquad { constructor() { this.x1 = this.x2 = this.y1 = this.y2 = 0; }
  set(type, f, q = .707) { const w = 2 * Math.PI * clamp(f, 20, SR * .45) / SR, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q); let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = a; b1 = 0; b2 = -a; }
    const a0 = 1 + a; this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * c / a0; this.a2 = (1 - a) / a0; return this; }
  run(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; } }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const saw = ph => 2 * (ph - Math.floor(ph + .5));
const pulse = (ph, d = .3) => (ph - Math.floor(ph)) < d ? 1 : -1;
const crush = x => x;  // no bit reduction: keep it cinematic, not chiptune
const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
const sawb = (ph, dt) => { const t = ph - Math.floor(ph); return 2 * t - 1 - blep(t, dt); };  // band-limited saw

/* ---------- epic percussion (fx bus, never ducked) ---------- */
function duckAt(t0, depth = .35, rel = .16) { const s0 = Math.floor(t0 * SR); for (let i = 0; i < SR * .5; i++) { const k = s0 + i; if (k >= N) break; DUCK[k] = Math.min(DUCK[k], 1 - depth * Math.exp(-i / SR / rel)); } }
function taiko(t0, g = 1, f0 = 78) { let ph = 0; const lp = new Biquad().set('lp', 700, .8);
  put(t0, .9, (t) => { ph += (f0 * (1 + .6 * Math.exp(-t * 30))) / SR; return (Math.tanh(Math.sin(2 * Math.PI * ph) * 1.7) * .9 + lp.run(noise()) * Math.exp(-t * 30) * .9) * Math.exp(-t * 6.5); }, { gain: .75 * g, pan: (f0 - 78) / 60, send: .45 }); }
function boom(t0, g = 1) { let ph = 0; put(t0, 2.2, (t) => { ph += (36 + 40 * Math.exp(-t * 9)) / SR; return Math.tanh(Math.sin(2 * Math.PI * ph) * 2.2) * Math.exp(-t * 1.9); }, { gain: .9 * g, send: .25 }); duckAt(t0); }
function kick(t0, g = 1) { taiko(t0, g * .9, 64); }
function snareHit(t0, g = 1) { const bp = new Biquad().set('bp', 1600, .6); let ph = 0;
  put(t0, .6, (t) => { ph += (170 + 50 * Math.exp(-t * 30)) / SR; return Math.sin(2 * Math.PI * ph) * Math.exp(-t * 14) * .8 + bp.run(noise()) * Math.exp(-t * 7) * 1.6; }, { gain: .5 * g, send: .75 }); }
function hat(t0, g = 1) { const hp = new Biquad().set('hp', 8500, .9); put(t0, .04, (t) => hp.run(noise()) * Math.exp(-t * 100), { gain: .12 * g, pan: .35, send: .1 }); }
function crash(t0, g = 1) { const hp = new Biquad().set('hp', 4500, .6); put(t0, 2.4, (t) => hp.run(noise()) * Math.exp(-t * 1.7), { gain: .3 * g, pan: -.2, send: .7 }); }
function revCym(t0, len, g = 1) { const hp = new Biquad().set('hp', 4000, .6); put(t0, len, (t) => { const u = t / len; return hp.run(noise()) * u * u * u * (u > .985 ? 0 : 1); }, { gain: .45 * g, send: .5 }); }
function timpRoll(t0, len, g = 1) { let t = 0; while (t < len) { const u = t / len; taiko(t0 + t, g * (.25 + .8 * u * u), 70 + 6 * u); t += u < .5 ? .09 : u < .8 ? .06 : .04; } }
const clap = (t0, g = 1) => snareHit(t0, g * .8);

/* ---------- orchestra (music bus) ---------- */
function brass(t0, notes, len, g = 1, swell = 6) { const lps = [new Biquad(), new Biquad()]; const vs = notes.flatMap(m => [-.07, .07].map((d, j) => ({ f: mtof(m + d), ph: j * .41, side: j })));
  put(t0, len, (t, i) => { if (i % 32 === 0) { const c = 260 + 3600 * (1 - Math.exp(-t * swell)) * (1 - .35 * Math.min(1, t / 1.2)); lps[0].set('lp', c, 1.1); lps[1].set('lp', c * 1.04, 1.1); }
    const env = Math.min(1, t / .07) * Math.min(1, (len - t) / .35); let l = 0, r = 0;
    for (const v of vs) { v.ph += v.f / SR; const s = sawb(v.ph, v.f / SR); if (v.side) r += s; else l += s; }
    return [Math.tanh(lps[0].run(l) * 2.2 / vs.length * 2) * env, Math.tanh(lps[1].run(r) * 2.2 / vs.length * 2) * env]; }, { gain: .42 * g, send: .5, bus: 'music' }); }
function choir(t0, notes, len, g = 1) { const f1 = [new Biquad().set('bp', 780, 4), new Biquad().set('bp', 800, 4)], f2 = [new Biquad().set('bp', 1150, 5), new Biquad().set('bp', 1180, 5)];
  const vs = notes.flatMap(m => [-.1, 0, .1].map((d, j) => ({ f: mtof(m + d), ph: j * .29, side: j % 2 })));
  put(t0, len, (t) => { const env = Math.min(1, t / .7) * Math.min(1, (len - t) / .8), vib = 1 + .004 * Math.sin(2 * Math.PI * 5.2 * t); let l = 0, r = 0;
    for (const v of vs) { v.ph += v.f * vib / SR; const s = sawb(v.ph, v.f * vib / SR); if (v.side) r += s; else l += s; }
    l /= vs.length; r /= vs.length; return [(f1[0].run(l) + f2[0].run(l) * .7) * env * 3.2, (f1[1].run(r) + f2[1].run(r) * .7) * env * 3.2]; }, { gain: .5 * g, send: .8, bus: 'music' }); }
function spiccato(t0, m, g = 1, pan = 0) { const bp = new Biquad().set('bp', 1100, .7); let ph = 0, ph2 = 0; const f = mtof(m);
  put(t0, .16, (t) => { ph += f / SR; ph2 += f * 1.004 / SR; return bp.run(sawb(ph, f / SR) + sawb(ph2, f * 1.004 / SR)) * Math.min(1, t / .003) * Math.exp(-t * 16) * 1.6; }, { gain: .3 * g, pan, send: .45, bus: 'music' }); }
function low(t0, m, len, g = 1) { let ph = 0; const f = mtof(m); put(t0, len, (t) => { ph += f / SR; return Math.tanh((sawb(ph, f / SR) * .5 + Math.sin(2 * Math.PI * ph)) * 1.4) * Math.min(1, t / .02) * Math.min(1, (len - t) / .1) * .7; }, { gain: .35 * g, send: .15, bus: 'music' }); }

// low string section chugging repeated notes (cellos / violas), band-limited, ensemble-detuned
function strings8(t0, m, g = 1, pan = 0) { const lp = new Biquad(); const vs = [-.12, -.04, .05, .13].map(d => ({ f: mtof(m + d), ph: Math.random() }));
  put(t0, .3, (t, i) => { if (i % 16 === 0) lp.set('lp', 700 + 2200 * Math.exp(-t * 14), .8); let s = 0; for (const v of vs) { v.ph += v.f / SR; s += sawb(v.ph, v.f / SR); }
    return lp.run(s / vs.length + noise() * .04 * Math.exp(-t * 40)) * Math.min(1, t / .006) * Math.exp(-t * 8.5); }, { gain: .42 * g, pan, send: .45, bus: 'music' }); }
// sustained string swell with a growing tremolo for the cold open
function stringSwell(t0, notes, len, g = 1) { const lps = [new Biquad(), new Biquad()]; const vs = notes.flatMap(m => [-.1, 0, .1].map((d, j) => ({ f: mtof(m + d), ph: Math.random(), side: j % 2 })));
  put(t0, len, (t, i) => { const u = t / len; if (i % 32 === 0) { lps[0].set('lp', 400 + 2600 * u * u, .7); lps[1].set('lp', 420 + 2600 * u * u, .7); }
    const trem = 1 - .45 * u * (.5 + .5 * Math.sin(2 * Math.PI * (6 + 8 * u) * t)); let l = 0, r = 0;
    for (const v of vs) { v.ph += v.f / SR; const x = sawb(v.ph, v.f / SR); if (v.side) r += x; else l += x; }
    const env = Math.pow(u, 1.4) * trem * Math.min(1, (len - t) / .05); return [lps[0].run(l) * env * 2.4 / vs.length, lps[1].run(r) * env * 2.4 / vs.length]; }, { gain: .45 * g, send: .6, bus: 'music' }); }
// the heroic melody: ONE legato line with portamento, delayed vibrato, dark horn/strings ensemble
function legato(t0, line, g = 1) { const total = line.reduce((a, [, d]) => a + d, 0) + .5; const starts = []; let acc = 0; for (const [m, d] of line) { starts.push([acc, m, d]); acc += d; }
  const lps = [new Biquad().set('lp', 1500, .7), new Biquad().set('lp', 1500, .7)], fm = [new Biquad().set('bp', 480, 1.8), new Biquad().set('bp', 500, 1.8)];
  const det = [-.09, -.05, -.01, .02, .06, .1]; const ph = det.map(() => Math.random()); let fcur = mtof(line[0][0]);
  put(t0, total, (t) => { let k = starts.length - 1; while (k > 0 && t < starts[k][0]) k--; const [st, m, d] = starts[k], tin = t - st;
    fcur += (mtof(m) - fcur) * (1 - Math.exp(-1 / (SR * .055)));                                   // 55 ms glide between notes
    const vib = 1 + .0045 * Math.min(1, Math.max(0, tin - .15) / .25) * Math.sin(2 * Math.PI * 5.3 * t);
    const accent = 1 + .25 * Math.exp(-tin * 7), env = Math.min(1, t / .12) * Math.min(1, (total - t) / .45) * accent;
    let l = 0, r = 0; det.forEach((dd, j) => { const f = fcur * Math.pow(2, dd / 12) * vib; ph[j] += f / SR; const x = sawb(ph[j], f / SR) * .8 + Math.sin(2 * Math.PI * ph[j] * .5) * .35; if (j % 2) r += x; else l += x; });
    l /= 3; r /= 3; return [(lps[0].run(l) * .8 + fm[0].run(l) * .9) * env, (lps[1].run(r) * .8 + fm[1].run(r) * .9) * env]; }, { gain: .34 * g, send: .75, bus: 'music' }); }

function horn(t0, m, len, g = 1) { brass(t0, [m, m - 12], len, .55 * g, 4); }
const stab = (t0, notes, g = 1) => brass(t0, notes, .5, g, 18);
const pad = (t0, notes, len, g = 1) => choir(t0, notes, len, g * .7);
function sub808(t0, m, len, g = 1) { low(t0, m, len, g); }

/* ---------- digital sound design ---------- */
function fm(t0, f, g = 1, pan = 0, ratio = 0, idx = 0, dec = 34) { const b = f / 2, d = dec * .45;  // celesta / glass tone
  put(t0, .5, (t) => (Math.sin(2 * Math.PI * b * t) * .75 + Math.sin(2 * Math.PI * b * 2 * t) * .3 * Math.exp(-t * d * 2) + Math.sin(2 * Math.PI * b * 3.01 * t) * .12 * Math.exp(-t * d * 3)) * Math.min(1, t / .004) * Math.exp(-t * d), { gain: .075 * g, pan, send: .55 }); }
function ping(t0, m, g = 1, pan = 0) { fm(t0, mtof(m), 1.3 * g, pan, 3.5, 2.5, 7); fm(t0 + .09, mtof(m + 7), .6 * g, -pan, 3.5, 2, 9); }
function glitch(t0, len, g = 1) { const hp = new Biquad().set('bp', 6500, 1.2); put(t0, len + .15, (t) => hp.run(noise()) * Math.sin(Math.PI * Math.min(1, t / (len + .15))) , { gain: .1 * g, pan: .2, send: .5 }); }
function whoosh(t0, len, g = 1, { f0 = 250, f1 = 3200, pan0 = -.7, pan1 = .7 } = {}) { const bpL = new Biquad(), bpR = new Biquad();
  put(t0, len, (t, i) => { const u = t / len; if (i % 16 === 0) { const f = f0 * Math.pow(f1 / f0, u); bpL.set('bp', f, 1.6); bpR.set('bp', f * 1.07, 1.6); }
    const env = Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.5), p = pan0 + (pan1 - pan0) * u;
    return [crush(bpL.run(noise()), 24) * env * (1 - p) * 1.5, crush(bpR.run(noise()), 24) * env * (1 + p) * 1.5]; }, { gain: .5 * g, send: .3 }); }
function riser(t0, len, g = 1, f0 = 180, f1 = 1600) { const hp = new Biquad(); let ph = 0, ph2 = 0;
  put(t0, len, (t, i) => { const u = t / len, f = f0 * Math.pow(f1 / f0, u * u); if (i % 32 === 0) hp.set('hp', 300 + 6000 * u * u, .8); ph += f / SR; ph2 += f * 1.498 / SR;
    const gate = 1;
    return (hp.run(noise()) * .55 + Math.sin(2 * Math.PI * ph) * .16 + Math.sin(2 * Math.PI * ph2) * .1) * Math.pow(u, 1.6) * gate * (u > .98 ? (1 - u) / .02 : 1); }, { gain: .5 * g, send: .45 }); }
function impact(t0, size = 1) { let ph = 0; const bp = new Biquad().set('bp', 2400, .8);
  put(t0, 1.3 * size, (t) => { const f = 34 + 70 * Math.exp(-t * 16); ph += f / SR; return Math.tanh(Math.sin(2 * Math.PI * ph) * 2) * Math.exp(-t * (3.4 / size)); }, { gain: .95 * size, send: .2 });
  put(t0, .1, (t) => crush(bp.run(noise()), 6) * Math.exp(-t * 42), { gain: .6 * size, send: .5 });
  kick(t0, .7 * size); }
function strike(t0) { const bp = new Biquad().set('bp', 3200, 2); put(t0, .07, (t) => (bp.run(noise()) * 1.4 + Math.sin(2 * Math.PI * 2100 * t) * .6) * Math.exp(-t * 60), { gain: .95, send: .3 }); kick(t0, .6); glitch(t0 + .02, .12, .7); }
function pock(t0, g = 1, pan = 0) { put(t0, .07, (t) => Math.sin(2 * Math.PI * 950 * Math.exp(-t * 20) * t) * Math.exp(-t * 48), { gain: .28 * g, pan, send: .2 }); }
function type(t0) { fm(t0, 2400 + Math.random() * 800, .45, (Math.random() - .5) * .5, 1.5, 1, 90); }
function whistle(t0, len, f0, f1, g = 1) { const bp = new Biquad(); put(t0, len, (t, k) => { const u = t / len; if (k % 16 === 0) bp.set('bp', f0 * Math.pow(f1 / f0, u), 3); return bp.run(noise()) * Math.sin(Math.PI * u) * 1.6; }, { gain: .14 * g, send: .45 }); }

function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const eOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);


/* ---------- REEL score: same grid as the long cut (120 BPM half-time), locked to the reel's cues ---------- */
const B = .5, S16 = B / 4, BAR = 2, T0 = 1.0, FIN = END_AT + 1.2, END = Math.max(T0 + 4, END_AT - 2.0);
const PROGS = [
  [[[57, 60, 64], 33], [[53, 57, 60], 29], [[48, 52, 55], 36], [[55, 59, 62], 31]],   // Am F C G (the long cut)
  [[[57, 60, 64], 33], [[55, 59, 62], 31], [[53, 57, 60], 29], [[52, 56, 59], 28]],   // Am G F E
  [[[53, 57, 60], 29], [[55, 59, 62], 31], [[57, 60, 64], 33], [[57, 60, 64], 33]],   // F G Am Am
  [[[57, 60, 64], 33], [[52, 55, 59], 28], [[53, 57, 60], 29], [[55, 59, 62], 31]],   // Am Em F G
];
const PROG = PROGS[VARIANT % 4];
// reading-friendly dynamics: calmer under dense text, fuller on the visual sections
const marks = [T0, ...CUES.filter(c => c > T0 && c < END)];
const LV = marks.map((m, i) => [m, i === 0 ? .6 : i % 2 ? .78 : .56]);
const lvAt = t => { let v = .6; for (const [a, l] of LV) if (t >= a) v = l; return v; };
const TAIKO = { 0: [1.1, 70], 3: [.55, 92], 6: [.6, 84], 8: [1, 64], 10: [.6, 92], 11: [.5, 84], 14: [.7, 76] };
// cold open into the first downbeat
low(0, 45, T0 + .1, .4); stringSwell(.05, [45, 52, 57, 60, 64], T0 - .05 + .05, .9); revCym(.15, T0 - .15, .8); timpRoll(.45, T0 - .45, .8);
boom(T0, .6); crash(T0, .5); snareHit(T0, .55); choir(T0, [57, 64, 69], 1.9, .5);
for (let t = T0; t < END - 1e-6; t += S16) {
  const n = Math.round((t - T0) / S16), b = n % 16, bar = Math.floor((t - T0) / BAR), [ch, root] = PROG[bar % 4], lv = lvAt(t), full = lv > .7;
  const tk = TAIKO[b]; if (tk && (full || b === 0 || b === 8)) taiko(t, tk[0] * lv, tk[1]);
  if (b === 0) { boom(t, .6 * lv); low(t, root + 12, BAR - .05, .5 * lv); choir(t, ch.map(x => x + 12), BAR + .05, .5 * lv); }
  if (b === 8 && full) snareHit(t, .8 * lv);
  if (b % 2 === 0) { hat(t + S16, full ? .85 : .45); const e = b / 2; strings8(t, ch[0] - 12 + [0, 0, 12, 0, 7, 0, 12, 0][e % 8], 1.05 * lv, e % 2 ? .35 : -.35); }
}
// heroic line once, on the fullest section, snapped to the bar grid
{ const full = LV.filter(([, l]) => l > .7).map(([a]) => a); const at = full.length ? full[Math.floor(full.length / 2)] : T0 + BAR * 4;
  const st = T0 + Math.ceil((at + .3 - T0) / BAR) * BAR;
  if (st + 6 < END) legato(st, VARIANT % 2
    ? [[69, .5], [72, .25], [76, .75], [74, .5], [72, .25], [71, .25], [72, 1.0], [76, .5], [79, .5], [81, 1.25]]
    : [[64, .5], [69, .25], [72, .75], [71, .5], [69, .25], [67, .25], [69, 1.0], [72, .5], [76, .5], [79, 1.25]], .72); }
// chapter changes: a soft lift + a passing whoosh, never brass
CUES.filter(c => c > T0 && c < END).forEach((t, i) => { whoosh(t - .3, .45, .65, { pan0: i % 2 ? .7 : -.7, pan1: i % 2 ? -.7 : .7 }); boom(t, .38); crash(t, .22); fm(t + .15, 1700 + i * 180, .7); });
// build into the end card, then the tutti on the logo pop
for (let t = END; t < END + 1.0; t += S16) { const b = Math.round((t - END) / S16); if (b % 2 === 0) strings8(t, 40 + (b % 4 ? 12 : 0), 1.05, b % 4 ? .35 : -.35); }
choir(END, [52, 56, 59], 1.05, .55); low(END, 40, 1.0, .55); timpRoll(END + .5, .5, 1.0); revCym(END + .1, .9, .7);
choir(FIN - 1.45, [57, 64, 69], 1.55, .5); revCym(FIN - 1.4, 1.4, 1.2); timpRoll(FIN - .9, .9, 1.1);
boom(FIN, .85); crash(FIN, .85); snareHit(FIN, .75); taiko(FIN, .8, 60); taiko(FIN + .25, .6, 70); taiko(FIN + .5, .65, 60);
const TAIL = DUR - FIN - .15;
brass(FIN, [33, 45, 52, 57, 64, 69], TAIL, .8, 4); choir(FIN, [57, 64, 69, 72, 76], TAIL, .85); low(FIN, 33, TAIL, .75);
// logo sound design (same as the long cut)
whoosh(FIN - 1.5, .85, .6, { f0: 3500, f1: 300, pan0: .6, pan1: -.6 }); whistle(FIN - 1.05, .8, 600, 2600, .9);
whoosh(FIN - .85, .85, .6, { f0: 400, f1: 4000, pan0: -.5, pan1: .5 }); whoosh(FIN + .15, .6, .45, { f0: 5000, f1: 1200 }); ping(FIN + .02, 81, 1);
fm(END_AT + 1.75, 2000, .55); fm(END_AT + 2.05, 2400, .5);

/* ---------- reverb + master ---------- */
function reverb(inp, spread) { const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map(d => ({ buf: new Float32Array(d + spread), i: 0, f: 0 }));
  const aps = [556, 441, 341, 225].map(d => ({ buf: new Float32Array(d + spread), i: 0 })); const out = new Float32Array(N);
  for (let n = 0; n < N; n++) { const x = inp[n] * .015; let y = 0;
    for (const c of combs) { const o = c.buf[c.i]; c.f = o * .68 + c.f * .32; c.buf[c.i] = x + c.f * .9; c.i = (c.i + 1) % c.buf.length; y += o; }
    for (const a of aps) { const o = a.buf[a.i]; const v = -y + o; a.buf[a.i] = y + o * .5; a.i = (a.i + 1) % a.buf.length; y = v; }
    out[n] = y; } return out; }
const rl = reverb(SL, 0), rrv = reverb(SRb, 23);
let peak = 0; const oL = new Float32Array(N), oR = new Float32Array(N);
for (let n = 0; n < N; n++) { const t = n / SR, fade = Math.min(1, t / .01) * Math.pow(Math.min(1, (DUR - t) / 1.2), 2), d = DUCK[n];
  oL[n] = Math.tanh((L[n] + ML[n] * d + rl[n] * 1.5) * .5) * fade; oR[n] = Math.tanh((R[n] + MR[n] * d + rrv[n] * 1.5) * .5) * fade; peak = Math.max(peak, Math.abs(oL[n]), Math.abs(oR[n])); }
const norm = .89 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) { buf.writeInt16LE(Math.round(clamp(oL[n] * norm, -1, 1) * 32767), 44 + n * 4); buf.writeInt16LE(Math.round(clamp(oR[n] * norm, -1, 1) * 32767), 46 + n * 4); }
fs.writeFileSync(process.argv[5], buf); console.log('wrote', process.argv[5], 'peak', peak.toFixed(2));
