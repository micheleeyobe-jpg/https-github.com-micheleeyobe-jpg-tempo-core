# Quality report

Date: 2026-12-11. Checked with Playwright 1.x / Chromium against the dev server (`npm run qa`): **140 of 140 checks pass**. Raw results: `qa-output/report.json`. `npm run build` succeeds (TypeScript strict, JS 85 kB gzip).

## What was tested
| Area | Checks |
|---|---|
| Assets | Fonts and the walk-through video preloaded; zero console errors, failed requests or HTTP ≥ 400 in every composition |
| Scenes | All 6 scenes × 3 compositions: exact headline text, fully visible, nothing outside the 1080 × 1920 frame, headline clear of the content below, headline inside safe width |
| Video | Walk-through decodes and plays in scenes 3 and 5; fills the full stage height uncropped (object-fit contain, native aspect); held back until its frame lands; freezes on pause, resumes on play; captions switch at the right footage times; holds its last frame (no restart) |
| Transitions | Full unattended run at 5 s/scene plays scenes 1 → 6 in order and finishes (`window.__kikoDone`) |
| Controls | Play, pause, prev, next, restart, scene select, 3 compositions, preview guides, per-scene durations (+ persistence), full screen, hide/show controls, keyboard shortcuts |
| Responsive | 390 × 844, 768 × 1024, 1280 × 720, 1920 × 1080, 1080 × 1920: stage fits, stays 9:16, no scrollbars |
| Recording | `npm run record` produced a 1080 × 1920, 30 fps MP4 (checked on a 5 s/scene run, frames reviewed) |

## Bugs found and fixed during QA
* A scene whose animation was longer than its configured duration never completed on time (found by the auto-advance run). Content is now fitted to the scene length.
* Previous/Next used a state updater with side effects. Replaced with a ref-based `go()`.
* A caption fade scheduled at t = 99 s made the content timeline 99 s long and played Scene 03 at 6× speed. Fixed and re-verified with screenshots.

## Honest limits
* **Editorial choices were reviewed by me on screenshots and contact sheets only.** Please watch a full recording once before publishing.
* The Scene 03 footage is Crown Studio's own card, shown for about 42 s: it includes the studio's public phone and email as they appear on that card. Confirm the studio approves, or trim those seconds in `cut-footage.sh`.
* The About section's text shows raw markdown asterisks (`**…**`) in the studio's real card; it is skimmed at 3× for 1.5 s rather than hidden. The footage also ends with the phone's own Android "Import contacts" screen, which lists the studio's links and contact details.
* The supplied logo is used in Scenes 2 and 6 and the WhatsApp number `0747 959 777` is shown in Scene 6. It is shown as given, without a country code: add one (e.g. `+256 …`) in `src/config.ts` if viewers outside Uganda will order.
* QR/NFC sharing is not in the footage; it is text only ("where supported"), as listed in your brief.
* The QA harness ignores `net::ERR_ABORTED` on `.mp4`/`.webm` requests (the browser cancelling a media download when a scene unmounts); every other failed request or HTTP error is a failure.
* Playwright's own recording is ~25 fps; use the real-browser capture (README, Option B) for the master.
* Not tested: Safari/Firefox, and playback with sound (all footage is muted by design).
* The skills named in the brief (ui-ux-pro-max, banner-design, brand, slides, ui-styling, design-system) are not installed in this environment; `frontend-design` guidance and Context7 (GSAP React docs) were used instead. Figma/other design connectors failed to connect (proxy).

## Pacing (v3)
Default scene lengths: problem 6 s, solution 5 s, real business 46 s, features 8 s, value 5 s, call to action 6 s: 76 s in total (was 96 s). Shorter scenes
play the same choreography time-compressed, so the brand intro and feature reveals are quicker but still complete before each fade-out.
Being full-screen, Scene 03 is the one scene where the presenter will cover part of the graphics.
