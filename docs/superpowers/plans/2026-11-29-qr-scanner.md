# Secret Santa QR Scanner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every Secret Santa clue able to scan a printed QR code and open its encoded HTTP(S) destination, while restoring the timeline test suite.

**Architecture:** Add a shared browser-only scanner module and vendored local `jsQR` fallback derived from the proven `qrhunt` flow. The two direct clue pages initialise it on load; the homepage initialises it only when its existing reveal flow shows Clue 1.

**Tech Stack:** Plain HTML, CSS, browser MediaDevices API, BarcodeDetector, vendored jsQR, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-11-29-qr-scanner-design.md`

## Global Constraints

- Keep the site buildless and load no external network resources.
- Request camera access only after an explicit Scan QR click.
- Use `BarcodeDetector` first and a local `jsQR` fallback.
- Navigate only to scanned `http:` or `https:` URLs.
- Stop camera tracks when the overlay closes or the page unloads.
- The homepage control appears only after Clue 1 is revealed; direct clue-page controls appear immediately.

## Review Focus

- A QR payload with a non-HTTP(S) scheme must not navigate; cover this in the scanner unit test.
- Browsers without `BarcodeDetector` must load the local decoder; cover the fallback asset and loader contract.
- Closing while `getUserMedia` is pending must stop the late stream; cover attempt invalidation in the scanner unit test.
- The homepage must not expose the control during its fictional scan; cover its initially hidden markup and reveal call in the page contract.
- The close button and permission error state must leave the participant able to retry; cover their required DOM hooks in the page contract.

---

### Task 1: Restore the timeline suite and add scanner contracts

**Files:**
- Modify: `tests/sequence.test.cjs:3`
- Create: `tests/qr-scanner.test.cjs`

**Interfaces:**
- Consumes: static source paths under `src/`.
- Produces: Node contracts for the corrected timeline module and shared scanner markup/API.

- [ ] **Step 1: Correct the timeline test module path**

Change the import to `require('../src/sequence.js')`.

- [ ] **Step 2: Run the existing timeline test**

Run: `node --test tests/sequence.test.cjs`
Expected: PASS all existing timeline assertions.

- [ ] **Step 3: Write the failing QR scanner contract**

Assert that `src/qr-scanner.js` exports/defines `addQrScanner`, adds a `data-scan-qr` button labelled `Scan QR`, creates close/status/video DOM hooks, uses `new BarcodeDetector({ formats: ['qr_code'] })`, validates HTTP(S) URLs, tracks camera attempts, and refers to the local `src/vendor/jsQR.js` fallback. Assert that `src/vendor/jsQR.js` exists and direct clue pages load the shared scanner.

- [ ] **Step 4: Run the scanner contract to verify it fails**

Run: `node --test tests/qr-scanner.test.cjs`
Expected: FAIL because the scanner module, fallback asset, and page hooks do not exist.

### Task 2: Implement the shared QR scanner

**Files:**
- Create: `src/qr-scanner.js`
- Create: `src/vendor/jsQR.js`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `addQrScanner(container: Element): void` called after the clue container exists.
- Produces: a click-initiated camera overlay that decodes QR frames and opens validated HTTP(S) destinations.

- [ ] **Step 1: Implement `addQrScanner(container)`**

Append a bottom `Scan QR` button and accessible full-screen overlay to `container`/the document. Request the environment-facing camera only on click, decode with `BarcodeDetector` first, and load `vendor/jsQR.js` only when needed. Use an incrementing attempt token to discard camera streams that resolve after close; stop tracks on close and `pagehide`.

- [ ] **Step 2: Add scanner styling**

Style `.scan-qr`, `.camera-overlay`, `.camera-preview`, `.camera-close`, and `.camera-status` in the existing Christmas style. The overlay must cover the viewport and keep its close control keyboard accessible.

- [ ] **Step 3: Run the scanner contract to verify it passes**

Run: `node --test tests/qr-scanner.test.cjs`
Expected: PASS.

### Task 3: Attach the scanner to every clue page

**Files:**
- Modify: `src/index.html`
- Modify: `src/app.js`
- Modify: `src/chjsutrktx.html`
- Modify: `src/pstjkbrolb.html`

**Interfaces:**
- Consumes: `window.addQrScanner(container)` from `src/qr-scanner.js`.
- Produces: one Scan QR control after each displayed clue, without changing the existing reveal sequence.

- [ ] **Step 1: Extend the failing page contract**

Add assertions that all three pages load `qr-scanner.js`; `index.html` includes a hidden scanner host; `app.js` invokes `addQrScanner` only upon revealing Clue 1; and both direct clue pages invoke it after their clue markup.

- [ ] **Step 2: Run the page contract to verify it fails**

Run: `node --test tests/qr-scanner.test.cjs`
Expected: FAIL because the pages are not yet wired to the scanner.

- [ ] **Step 3: Wire each page to the scanner**

Load the shared script locally on all pages. Keep the homepage scanner host hidden until the `awaitingClue` branch completes, then initialise its scanner exactly once. Initialise direct clue-page scanners on DOM ready beneath their existing clue sections.

- [ ] **Step 4: Run all automated tests**

Run: `node --test tests/*.test.cjs`
Expected: PASS with timeline and QR contracts.

- [ ] **Step 5: Run syntax and local-server checks**

Run: `node --check src/app.js && node --check src/qr-scanner.js && python3 -m http.server 4173 --bind 0.0.0.0` from `src/`, then request all three pages locally.
Expected: each page returns HTTP 200 and includes its Scan QR integration. Camera hardware verification remains a manual HTTPS deployment check.

- [ ] **Step 6: Commit**

```bash
git add src tests docs/superpowers/specs/2026-11-29-qr-scanner-design.md docs/superpowers/plans/2026-11-29-qr-scanner.md
git commit -m "feat: add QR scanner to clues"
```
