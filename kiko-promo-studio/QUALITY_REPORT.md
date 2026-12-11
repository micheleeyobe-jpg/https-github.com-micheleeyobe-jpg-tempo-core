# Quality report

Date: 2026-12-11. Checked with Playwright 1.x / Chromium against the dev server (`npm run qa`): **134 of 134 checks pass**. Raw results: `qa-output/report.json`. `npm run build` succeeds (TypeScript strict, JS 85 kB gzip).

## What was tested
| Area | Checks |
|---|---|
| Assets | Fonts, gallery video and all 5 stills preloaded; zero console errors, failed requests or HTTP ≥ 400 in every composition |
| Scenes | All 6 scenes × 3 compositions: exact headline text, fully visible, nothing outside the 1080 × 1920 frame, headline clear of the content below, headline inside safe width |
| Video | Decodes and plays in scenes 3 and 5; held back until its shot lands; freezes on pause, resumes on play; loops inside its cut |
| Transitions | Full unattended run at 5 s/scene plays scenes 1 → 6 in order and finishes (`window.__kikoDone`) |
| Controls | Play, pause, prev, next, restart, scene select, 3 compositions, preview guides, per-scene durations (+ persistence), full screen, hide/show controls, keyboard shortcuts |
| Responsive | 390 × 844, 768 × 1024, 1280 × 720, 1920 × 1080, 1080 × 1920: stage fits, stays 9:16, no scrollbars |
| Recording | `npm run record` produced a 1080 × 1920, 30 fps MP4 (checked on a 5 s/scene run, frames reviewed) |

## Bugs found and fixed during QA
* A scene whose animation was longer than its configured duration never completed on time (found by the auto-advance run). Content is now fitted to the scene length.
* Previous/Next used a state updater with side effects. Replaced with a ref-based `go()`.
* A caption fade scheduled at t = 99 s made the content timeline 99 s long and played Scene 03 at 6× speed. Fixed and re-verified with screenshots.

## Honest limits
* **Editorial choices were reviewed by me on contact sheets and screenshots only.** Please watch a full recording once before publishing.
* The supplied logo is used in Scenes 2 and 6 and the WhatsApp number `0747 959 777` is shown in Scene 6 (QA re-run: 134 of 134 pass). The number is shown as given, without a country code: add one (e.g. `+256 …`) in `src/config.ts` if viewers outside Uganda will order.
* The "Gallery", "Services and projects", "Location" and "Direct contact" shots are what the Crown Studio card visibly contains. "QR and NFC sharing (where supported)" and the Scene 4 feature list come from your brief; no footage of QR/NFC was supplied, so it is text only.
* The contact shot shows the studio's own public phone and email as they appear on its card. Blur or drop `contact.jpg` if the studio has not approved that.
* Playwright's own recording is ~25 fps; use the real-browser capture (README, Option B) for the master.
* Not tested: Safari/Firefox, and playback with sound (all footage is muted by design).
* The skills named in the brief (ui-ux-pro-max, banner-design, brand, slides, ui-styling, design-system) are not installed in this environment; `frontend-design` guidance and Context7 (GSAP React docs) were used instead. Figma/other design connectors failed to connect (proxy).
