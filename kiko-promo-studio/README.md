# Kiko Portfolio — Promo Studio

Animated 1080 × 1920 (9:16) background presentation for the Siem MJ promo. The influencer stands in front of it and
demonstrates his own card on his own phone, so the graphics never simulate a phone: the studio footage is shown as a clean, unframed-by-device recording panel.
It shows the problem, the brand, a long real walk-through of a photography studio's card (Crown Studio), features, value and the call to action.

Standalone project: React + TypeScript + GSAP + Vite. It does not touch the Kiko Portfolio site, Kiko Workforce, Kiko Nexus, Supabase or any production config.

```bash
npm install
npm run dev        # http://localhost:5173  (controls visible)
npm run build && npm run preview
npm run qa         # Playwright checks, needs the dev/preview server running
npm run record     # records the presentation to recordings/*.mp4
```

## Running it

| URL parameter | Effect |
|---|---|
| `?layout=left` / `right` / `center` | Presenter composition. `left`: presenter on the left, graphics on the right. `right`: mirrored. `center`: graphics tucked to the right edge, scaled down, for a presenter in the middle. |
| `?record=1` | Recording mode: no controls, no guides, no cursor, autoplay, 1:1 stage. |
| `?scene=3` | Start at a scene (1–6). |
| `?d=11,9,43,13,9,10` | Scene durations in seconds. Minimum 5. |
| `?autoplay=0`, `?loop=1`, `?preview=0`, `?controls=0` | Start paused, loop, hide guides, hide the control bar. |

Controls (bottom bar): Play/Pause, Prev, Next, Restart, Loop, scene tabs with progress, presenter composition, **Preview guides**
(blue presenter zone + safe frame, never recorded), Full screen, Hide controls, per-scene durations (saved in the browser).
Keys: `Space` play/pause, `←/→` scenes, `F` full screen, `H` hide controls, `R` restart. When hidden, a faint "Show controls" button sits top-right.
If you shorten a scene, its animation is time-compressed to still finish before the fade-out.

## Presenter compositions

The headline always sits in the top 500 px (clear of a presenter framed from the chest up). All supporting graphics live in one column:

| Composition | Presenter zone | Graphics column |
|---|---|---|
| left | x 0–575 | x 590–1040 |
| right | x 505–1080 | x 40–490 |
| center | x 250–830 | x ≈ 700–1040 (scaled 78%, overlaps the presenter's shoulder, so frame him a little narrow) |

Turn on **Preview guides** while you frame the shot.

## Footage: how it was edited

Raw file: `assets-source/crown-studio-walkthrough.mp4` (75 s, 590 × 1280 portrait, with audio; not committed, 21 MB).
`scripts/cut-footage.sh` is the edit decision list. It crops the black status/gesture bars, strips audio, speeds up the slow stretches and writes
`public/assets/video/walkthrough.{mp4,webm,jpg}` (**39.4 s**, about 52 % of the raw take; 0–50.8 s of it is used).

| Raw time | Speed | Content |
|---|---|---|
| 0–6 s | 1× | profile, Save Contact / Share, social links |
| 6–10.5 s | 3× | About text, skimmed |
| 10.5–21 s | 1.25× | selected work cards |
| 21–40 s | 1.5× | photography gallery scroll |
| 40–50.8 s | 1× | services, contact + Save Contact, location map |
| 50.8 s → end | dropped | Android "Import contacts" dialogs |

Scene 03 plays this cut continuously in a rounded gold-edged panel (no device bezel). A caption and a gold progress rail follow the footage's own clock,
so they stay in sync through pause/resume, restart. Caption timings are `walkthroughCaptions` in `src/config.ts` (seconds of the cut file).
Scene 05 re-uses a gallery stretch of the same file in an arch crop.

### Replacing the screen recording
1. Put the new raw file in `assets-source/`, edit the segment list and crop at the top of `scripts/cut-footage.sh`, then `npm run cut -- assets-source/<file>.mp4`.
2. Update `walkthrough.end`, `accentClip` and `walkthroughCaptions` in `src/config.ts` to the new cut times, and `H` in `src/scenes/Scene03Demo.tsx` if the picture's aspect ratio changed.
3. Set Scene 03's duration to about cut length + 4 s (Controls → scene seconds, or `defaultScenes` in `src/config.ts`).
4. MP4 is served to Chrome/Safari and WebM to Chromium builds without H.264 (Playwright). The script makes both.

### Brand assets
* **Logo:** `public/assets/brand/kiko-logo.png` (round gold badge on black; a soft circular mask removes the black square). To change it, replace the file or set `brand.logoSrc` in `src/config.ts`.
* **WhatsApp ordering number:** `brand.whatsappNumber` in `src/config.ts` (currently `0747 959 777`). Empty it to show the button alone.

## Recording the presentation

**Option A, automatic (Playwright):**
```bash
npm run dev            # or: npm run build && npm run preview  (port 4173)
npm run record -- --layout=left --out=recordings/kiko-left.mp4
# --layout=right|center, --url=http://localhost:4173, --d=11,9,43,13,9,10
```
Needs `playwright` resolvable (`npm i -D playwright` outside this sandbox). Output is 1080 × 1920, 30 fps, H.264 (≈ 96 s with default timings), with the load lead-in trimmed.
Playwright's screen capture is ~25 fps VP8 re-encoded; fine for a background, but for the cleanest master use Option B.

**Option B, real browser capture:** open `…/?record=1&layout=left&autoplay=0` in Chrome, set the window/viewport to 1080 × 1920 (DevTools device toolbar, 100 % zoom),
start your screen recorder (OBS: window capture, 30/60 fps), then press `Space`. The presentation ends on its own; recording mode shows nothing else.

**Option C, live behind the presenter:** open it full screen (`F`) on a monitor/projector or in OBS as a browser source (1080 × 1920) and drive it with the on-page controls.

## Project layout
```
src/config.ts          copy, brand, scene durations, shot timings, asset names
src/App.tsx            player: scenes, timeline control, compositions, keyboard, recorder hooks
src/scenes/            Scene01Problem … Scene06Cta (one GSAP timeline each)
src/components/        SceneShell (fade + gold-sweep transition), Background, Controls, Guide, SyncVideo, Logo
scripts/               cut-footage.sh, qa.cjs, record.cjs
public/assets/         video/, shots/, brand/
```
