# Playwright integration

Playwright is integrated into the repository and CI. Install the project and
the Chromium runtime once:

```powershell
npm ci
npx playwright install chromium
```

## Local runs

`playwright.config.ts` starts the Next development server automatically when
port 3000 is free, and reuses an already running server otherwise:

```powershell
npm run test:e2e
```

To test the exact static export served by the tiny dependency-free test
server:

```powershell
npm run build:static
$env:PLAYWRIGHT_WEB_SERVER_COMMAND = "node tests/e2e/static-server.mjs"
npm run test:e2e
```

Override the target when testing an already deployed environment:

```powershell
$env:PLAYWRIGHT_BASE_URL = "https://nineuu.xyz"
npm run test:e2e
```

## Coverage

- Seven public routes across desktop, tablet and mobile Chromium viewports.
- Horizontal overflow and primary landmark visibility.
- HUD/CTA viewport containment and sibling overlap constraints.
- GH/NT/PR paint visibility, including ancestor clipping regressions.
- Instruction, world-console and archive dialogs: focus containment, Escape,
  and focus restoration.
- Archive keyboard world switching.
- A viewport screenshot attached to each route smoke test for CI inspection.

The screenshots are run artifacts, not committed golden images. Geometry and
focus assertions provide deterministic pass/fail signals; Playwright still
captures a trace and failure screenshot when a test fails.
