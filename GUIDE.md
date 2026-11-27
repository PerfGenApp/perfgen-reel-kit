# PerfGen reel design system: composing a custom reel

Use this guide for any reel that isn't a tournament recap: a training session, a period or a season, a stat's progress, a training load month. You write the reel's script yourself, **only with PerfGen's blocks below**, then render it exactly like the recap (INSTRUCTIONS.md, path A, steps 2 to 5, with `reel=custom`).

## Rules

1. **Figures**: every number in the reel comes from a PerfGen tool result of this conversation (`get_session`, `get_training_load`, `get_strokes_gained`, `get_sector_stats`, `get_player_overview`, `get_season_plan`, `list_sessions`…), copied as is or rounded to fewer decimals for display. Picking a value out of a series PerfGen gave (its best month) is fine; computing a new one (a sum, an average, a ratio PerfGen didn't give) or estimating is not. A scene without its figures is dropped, not invented. Keep every figure in the `D` block at the top of the script, with the tool it came from, and draw from `D` only.
2. **Design**: PerfGen's blocks, palette and fonts only. No other colour, font, image, emoji or library; no drawing code of your own beyond placing blocks (a simple `line`, `dot` or `ring` is fine).
3. **Brand**: the PerfGen end card closes every reel (`endCard(t, END, { closed: true })`); the top bar (PERFGEN GOLF + your `label`) is drawn for you.
4. **Language**: every text through `tr({ fr: '…', en: '…' })`; numbers through `fr(v, d)` / `sgn(v, d)` (French decimal comma and a true minus sign in French).
5. **The player**: their name as in PerfGen. The coach publishes only with the player's consent (and the parents' for a minor).

## The script: `moteur/reels/custom.js`

```js
/* <topic> · figures: get_training_load (2026-10-01 → 2026-10-31), get_strokes_gained (same period) */
const D = { player: 'Paul Beauvy', sessions: 14, charge: 2310, sgTotal: 3.42 /* … every figure, nothing else */ };
const C = [5.6, 13.4, 22.4, 30.4], END = 34.6;      // scene cuts, end card start (= dur − 5.6)
REEL({
  dur: 40, endAt: END, cues: C, label: tr({ fr: 'OCTOBRE · PAUL BEAUVY', en: 'OCTOBER · PAUL BEAUVY' }),
  draw(t) {
    if (t < C[0]) {                                   // scene 1: hook
      kicker(tr({ fr: 'BILAN DU MOIS', en: 'MONTH REVIEW' }), 90, 400, life(t, .3, C[0] - .3));
      title([D.player.toUpperCase()], 90, 600, 150, .5, t, { out: C[0] - .5, accent: 0 });
    }
    if (t > C[0] - .1 && t < C[1]) {                  // scene 2
      const a = life(t, C[0], C[1] - .1);
      kicker(tr({ fr: 'STROKES GAINED', en: 'STROKES GAINED' }), 90, 400, a);
      bigNumber(D.sgTotal * eOutCubic(seg(t, C[0] + .2, C[0] + 1.4)), 90, 640, 190, a, { dec: 2, sign: true, unit: 'SG', color: COL.em2 });
    }
    // … one `if` per scene, then the closing scene up to END
    endCard(t, END, { closed: true });
  },
});
```

- `draw(t)` is called for every frame with `t` in seconds and must be a **pure function of `t`**: no state between calls, no `Math.random` (use `rng(seed)`), no timers.
- **Timing**: 30 to 50 s; scenes of 6 to 9 s; `cues` are the cuts (the soundtrack hits on them); the end card needs the last 5.4 s (`endAt = dur − 5.6`). Scene `i` lives on `[C[i−1], C[i]]` and fades with `const a = life(t, C[i−1], C[i] − .1)`; kinetic titles start at `C[i−1] + .1` with `out: C[i] − .6`.
- **One idea per scene**: a kicker (mono label) at y ≈ 380–400, a title at y ≈ 470–490, then the content from `title(...).bottom + 60` down to y ≤ 1560.
- **Layout**: canvas 1080×1920; keep everything inside x 80–1000, y 250–1590 (the phone's reel UI covers the rest).

## Palette and fonts

`COL.bg` `#0A0A0A` background · `COL.surf` / `COL.el` surfaces · `COL.line` hairlines · `COL.fg` `#FAFAFA` text · `COL.soft` secondary text · `COL.muted` labels · `COL.em` `#10B981` brand emerald · `COL.em2` `#34D399` accent / positive · `COL.em3` light emerald · `COL.amber` caution · `COL.red2` `#F87171` negative · `COL.sky`, `COL.violet` (a second series only).
Positive values in `COL.em2`, negative in `COL.red2`, everything else `COL.fg` / `COL.soft`; one accent per scene.

`DISPLAY` (Saira, italic 900): titles and big numbers · `SANS` (Geist): sentences · `MONO` (Geist Mono): labels, kickers, table figures, uppercase with tracking.

## Blocks

`a` is the element's opacity (0–1, usually from `life`); `t` the current time; `t0` when the element enters.

| Block | What it draws |
|---|---|
| `title(lines, x, y, size, t0, t, { out, accent, maxW, align, color })` | Kinetic display lines (letters rise in at `t0`, leave at `out`), auto-fit to `maxW` (920). `accent`: how many first letters of line 1 in emerald (1; 0 none; 99 the whole line). Returns `{ size, bottom }`. |
| `kicker(s, x, y, a, { color, size, align })` | Mono uppercase label with a glowing dot, above a title. |
| `para(str, x, y, { size, maxW, t0, t, out, color, weight, align, stagger })` | Sentence revealed word by word, wrapped. Markup: `*emerald*`, `_muted_`, `~red~`; a no-break space (U+00A0) keeps "14 %" together. Returns the bottom y. |
| `paraHeight(str, { size, maxW })` | Height a `para` will take, to size a card first. |
| `bigNumber(v, x, y, size, a, { dec, unit, sign, color, unitColor, align })` | Huge figure; animate it by passing `v * eOutCubic(seg(t, t0, t0 + 1.2))`. |
| `chip(s, x, y, a, { color, size, fill, align })` | Rounded mono pill centred on `y`; returns its width (to line chips up). |
| `card(x, y, w, h, a, { accent, glowA, fill })` | Dark rounded panel with an emerald glow; `accent` adds a 6 px coloured bar on its left. |
| `infoCard(t, { t0, t1, y, label, body, size })` | Card with a kicker and a paragraph (a definition, a key fact); returns its bottom. |
| `bullets(t, { t0, t1, x, y, items, size, every, gap })` | Points revealed one by one (`every` seconds apart), with markup; the closing "takeaways" scene. |
| `barRow(x, y, w, h, v, a, { label, value, color })` | Horizontal bar filled to `v` (0–1), label and value above it. |
| `gauge(cx, cy, r, v, a, { w, color })` | Donut gauge filled to `v` (0–1). |
| `lineChart(x, y, w, h, vals, p, a, { min, max, color, dots })` | Area line chart drawn up to progress `p` (0–1); returns the points. |
| `tile(x, y, w, label, value, a, { color, h })` | Small stat tile: mono label, display value (a string). |
| `ratioBlock(x, y, num, den, p, a, { label, color, dec })` | Big percentage counting up with "num / den" under it. |
| `holeGrid(x, y, states, t, t0, a, { cols, size, label })` | Grid of holes or items, each `'ok'` (emerald), `'miss'` (red) or `'na'`. |
| `meter(x, y, label, v, a, { n, color })` | Row of `n` dots, `v` of them lit (an RPE, a level). |
| `outlineBig(s, x, y, size, t, t0, t1)` | Huge outlined figure that draws on, then fills: a hook. |
| `corridor(cx, yTop, yBot, wTop, wBot, a)` | A fairway seen from above. |
| `arrowTo(x0, y0, x1, y1, color, a)` · `line(...)` · `dot(...)` · `ring(...)` · `text(...)` | Small marks and plain text. |
| `endCard(t, t0, { closed: true })` | PerfGen logo sequence, from `t0` to the end. |

Timing helpers: `life(t, t0, t1)` fade in/out envelope · `seg(t, a, b)` 0→1 progress · `eOutExpo`, `eOutCubic`, `eOutBack`, `eInOutCubic` easings · `lerp`, `clamp` · `fr(v, d)`, `sgn(v, d)` numbers · `hexA(color, alpha)` · `measureText(s, size, opts)`.

## Scene ideas by topic

- **A training session** (`get_session`, `get_training_load`): hook (player, date, the session's objective) → each exercise with its result (`barRow`, `ratioBlock`, `tile`) → planned vs actual load → takeaways (`bullets`).
- **A period or a season** (`get_strokes_gained`, `get_sector_stats`): hook → total SG (`bigNumber`) → SG by sector (`barRow`, positive emerald / negative red) → one sector in detail (`tile`s) → takeaways.
- **A stat's progress** (`get_sector_stats` over successive periods, `get_player_overview`): hook (`outlineBig` of the latest value) → `lineChart` of the values PerfGen gave → what changed.
- **A training load month** (`get_training_load` monthly series): `lineChart` of the charge → `tile`s (sessions, minutes, intensity) → takeaways.

## Examples

`exemples/reels/*.js` and `moteur/recap-template.js` are PerfGen's own reels: copy their structure, pacing and motion, **never their texts or figures** (the examples use fictional players). `exemples/*.jpg` show the look.

## Check before the full render

Render one frame in the middle of each scene with `window.renderAt(t)` and look at it: text inside the safe area, nothing clipped or overlapping, labels ≥ 20 px, sentences ≥ 40 px, figures matching `D`. Fix, check again, then render the 30 fps frames, the soundtrack and the MP4 as in INSTRUCTIONS.md (path A, steps 3 to 5, with `reel=custom` and the values of `window.DUR`, `window.ENDAT`, `window.CUES`).
