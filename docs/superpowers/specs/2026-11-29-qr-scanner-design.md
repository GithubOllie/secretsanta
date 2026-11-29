# Secret Santa QR Scanner

## Intent

Let hunt participants scan the next printed QR code from every clue page without leaving the Secret Santa site. The homepage shows the control once Clue 1 is revealed; the two direct clue pages show it beneath their clue text.

## Goals

- Fix the timeline test import so the existing test suite can run.
- Use the proven `qrhunt` browser scanner: native `BarcodeDetector` first, with a local `jsQR` fallback.
- Open only scanned HTTP(S) URLs and provide a close control, camera-permission feedback, and safe cleanup of camera tracks.
- Keep the scanner button at the bottom of each displayed clue.

## Non-goals

- Generating QR codes, storing scans, or accessing any device data beyond the camera stream selected by the participant.
- Changing clues, visual theme, or hunt routing.

## Approaches

1. **Native detector plus local fallback (chosen).** Matches `qrhunt`, works across more phone browsers, and needs a vendored decoder asset.
2. **Native detector only.** Smaller, but unsupported browsers cannot scan.
3. **External scanner app.** Avoids in-page camera access but does not meet the requested interaction.

## Design

A shared browser script adds the button, full-screen camera overlay, and scanner lifecycle to all three pages. It is loaded locally, alongside a vendored `jsQR` decoder copied from the working `qrhunt` repository. The homepage keeps the button hidden until its existing reveal sequence displays Clue 1; direct clue pages show it immediately. The scanner requests the environment-facing camera when available, decodes QR frames, validates an HTTP(S) destination, and then navigates there. Closing the overlay or leaving the page stops all tracks and rejects late camera responses.

Automated contract tests will assert the corrected timeline import, shared scanner assets, QR controls on all pages, and the native/fallback scanner hooks. Camera hardware is validated manually on an HTTPS deployment because browser camera permissions are unavailable over ordinary HTTP and cannot be exercised in Node.
