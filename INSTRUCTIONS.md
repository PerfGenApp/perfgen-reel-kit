# PerfGen Golf recap reel kit (v1)

This kit renders a vertical tournament recap reel (1080×1920, 30 fps, 50 s, H.264 + AAC) in PerfGen's own motion design. The figures come from PerfGen's `get_recap_reel_kit` tool (its `data` object); this kit brings the animation engine, the fonts and the soundtrack generator.

**Any other reel** (a training session, a season, a stat's progress): read `GUIDE.md`, PerfGen's design system, write `moteur/reels/custom.js` with its blocks, then render it with the steps below (from step 2, with `reel=custom`).

## Contents

| Path | Role |
|---|---|
| `donnees/recap.json` | **You write it**: the tool's `data` object, exactly as returned. The only source of figures. |
| `moteur/engine.html`, `lib.js`, `templates.js`, `mark.png` | Canvas animation engine, 1080×1920. Deterministic: every frame is a pure function of time. |
| `moteur/recap-template.js` | The recap reel: 50 s, 7 scenes, PerfGen end card. |
| `moteur/score-reel.mjs` | Writes the soundtrack as WAV (Node, no dependency). |
| `polices/` | Saira, Geist, Geist Mono (SIL Open Font License, see the `OFL-*.txt` files), loaded locally by `engine.html`. |
| `exemples/` | Frames of another player's reel: **the look** to match, not the figures. `exemples/reels/`: PerfGen reel scripts to learn from (fictional figures). |
| `GUIDE.md` | The design system for a custom reel: rules, blocks, palette, timing. |

## Rules

1. **Never change a figure and never recompute anything.** `donnees/recap.json` is the only source.
2. **Never redraw the reel.** Don't write another animation (PIL, matplotlib, MoviePy, Remotion…): run the engine as it is. If you can't run it, use path B and say what was missing.
3. **Keep the PerfGen logo and end card.**
4. **Language**: the `lang` the tool gave (`fr` or `en`).

## Path A: the MP4 file

1. **Fill the template.** Create `moteur/reels/recap.js`: copy `moteur/recap-template.js` and replace exactly `const D = /*DATA*/{}/*END*/;` with `const D = /*DATA*/<content of donnees/recap.json>/*END*/;`.
2. **Open the engine** in headless Chromium (Playwright or Puppeteer), viewport 1080×1920, launch flag `--allow-file-access-from-files`, at `file://<absolute path>/moteur/engine.html?reel=recap&lang=<lang>`. Wait for `window.ready === true`, then check `window.fontsOk === true` (otherwise the fonts didn't load: say so).
3. **Render the frames.** Read `window.DUR` (50 s). For every frame `f` from 0 to `DUR × 30 − 1` (1,500 frames), `await page.evaluate(f => window.renderFrame(f, 30, 2), f)` returns a JPEG data URL: save it as `frames/f00000.jpg`, `f00001.jpg`, … `window.renderAt(t)` renders a single frame at `t` seconds, handy to check a scene.
4. **Write the soundtrack** with the values read on the page (`window.DUR`, `window.ENDAT`, `window.CUES` joined by commas):
   `node moteur/score-reel.mjs 50 44.4 4.2,10.4,17,25.4,31.6,38.4 recap.wav 1`
   (last argument: music variant, 0 to 3).
5. **Encode the video**:
   ```
   ffmpeg -y -framerate 30 -i frames/f%05d.jpg -i recap.wav -map 0:v -map 1:a \
     -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 18M -profile:v high -level 4.2 -pix_fmt yuv420p \
     -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -t 50 -movflags +faststart recap.mp4
   ```
6. **Check** a few frames (2, 22 and 46 s) against `exemples/`: same layout, fonts and colours.

## Path B: when path A is impossible

Give a **standalone HTML page** that plays the reel in real time: the same engine, the data inlined, the fonts inlined (base64) or loaded from Google Fonts (Saira, Geist, Geist Mono), and a `requestAnimationFrame` loop calling `render(t)` (from `lib.js`) with `t` = elapsed seconds modulo `window.DUR`. If possible, add a "Record the video" button that captures the canvas (`captureStream` + `MediaRecorder`) for 50 s and downloads the file.

## Caption

Write a caption in the reel's language, 3 to 5 lines plus a few hashtags, **from the figures in `donnees/recap.json` only**, mentioning PerfGen Golf. Reading the data:
- `rounds`: score, par and SG of each round; `strokes`: total strokes; `toPar`: to par (negative = under par).
- `sgTotal`, `sectors[].sg`: strokes gained, total and by sector, against the PGA Tour benchmark (positive = better than the benchmark); `sectors[].n`: number of shots.
- `flags`: approach dispersion by pin position (%); `putt`: putts holed by distance band in feet; `threePutts`, `puttsPerRound`.

## Before publishing

The coach needs the player's consent to publish the reel (and the parents' consent for a minor).
