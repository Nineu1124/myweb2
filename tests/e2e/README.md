# Playwright checks

Install dependencies with Node 22.13 or later. The browser packages are needed only for QA.

```powershell
npm ci
npx playwright install chromium firefox webkit
npm run build:static
$env:PLAYWRIGHT_WEB_SERVER_COMMAND = "node tests/e2e/static-server.mjs"
npm run test:e2e
npm run test:cross
```

The test server expects `out/` in the project root. Port 3000 should be free. A running local server is reused outside CI, so set `PLAYWRIGHT_BASE_URL` explicitly to test a particular build. To test a development build, unset the two Playwright environment variables and run `npm run test:e2e`. CI checks the static export using Chromium.

## Coverage

- Fifteen main routes, two old bookmark redirects, an actual HTTP 404 and working recovery links.
- Six cartridge covers, the prototype, four interactive examples, separate section animations and the observatory foundation across viewport sizes.
- Project scenes and shelf progress, selected calendar dates, return paths, unlocked photo URLs, wall prints, downloads, the third tune and the final projection.
- Pixel typography, tap target sizes, small and landscape viewports, landmark visibility and canvas failure.
- Real menu links, history, proof annotations, modifier keys, focus return, reduced motion and no-script fallback.
- Three independent tickets, invalid and blocked storage, explicit clearing, splicing and the five-frame ending.
- Both tape sides, the ninth pixel, finite animations, keyboard and pointer effects, and motion suppression.
- Idle canvas changes, a stable landscape layer, modal suspension, per-tab pause, live motion preference changes, props and projector playback.
- Eight room objects, four skies, default music and effects, saved sound preferences and Web Audio fallback, cat memory, drag-and-drop wiring, maze checkpoints and three phone endings.
- The desk lamp, six illustrated notes, their chapters and project links, motion settings, and keyboard and touch controls. Run just these with `npm run test:e2e -- notebook.spec.ts`.
- Six prop conversations, their alternate drawings and the interrupted checkbox animation.
- Room and desk history, contextual return links, section focus, bookmarkable objects, progress-sensitive links, and the route from the last film frame to the cartridge.

The default run uses Chromium with desktop, tablet and phone dimensions. The cross-browser configuration uses desktop Firefox and touch-enabled WebKit with a phone viewport. These are browser simulations. Playwright keeps failure traces and screenshots under `test-results/` unless a different output folder is selected.
