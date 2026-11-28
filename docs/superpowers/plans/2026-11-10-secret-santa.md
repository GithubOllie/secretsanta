# Secret Santa Homepage Implementation Plan

> **For agentic workers:** Execute inline using superpowers:executing-plans.

**Goal:** Create a Christmas treasure-hunt homepage with an eight-second simulated scan/upload and joke reveal.
**Architecture:** Buildless static assets. A pure timeline function feeds a DOM controller; no remote resources or data access.
**Tech Stack:** HTML, CSS, JavaScript, Node's built-in test runner.
**Spec:** ../specs/2026-11-10-secret-santa-design.md

## Global Constraints
- Title: Secret Santa Treasure Hunt.
- Reveal at 8,000 milliseconds; scanning then uploading.
- Local simulation only. Clue is a clearly labelled editable placeholder.
- Work in the empty C:\Code\SecretSanta directory; stage in writable workspace before copying.

## Review Focus
- Stage boundaries and final upload value.
- Repeated clicks must not start overlapping runs.
- Skip/replay must cancel the old animation.
- Narrow screens, keyboard focus, reduced motion.
- No external resources, photo access or upload requests.

## Task 1: Complete static experience
- [x] Add sequence tests for boundary times, monotonic progress and delayed frames; observe failure.
- [x] Create index.html, styles.css, sequence.js and app.js. Timeline interface: HuntSequence.frame(elapsedMilliseconds) returns phase, photos and upload.
- [x] Run node --test tests/*.test.cjs and syntax checks: seven tests pass.
- [x] Exercise start, skip, full eight-second run and replay with the real controller in a simulated DOM/clock. Visual browser QA blocked by the browser's file-URL policy.
- [x] Copy verified files to the user-requested folder and verify matching hashes; write README with editing/hosting instructions.

## Execution record
Ruling: user correction of title and timing refines the proposed design; proceed inline with the requested build. No hosted Site or Git repository is needed for this empty local static folder.

Final verification: all seven tests and both JavaScript syntax checks pass from C:\Code\SecretSanta. Fresh-context review found no actionable correctness issues. No browser rendering claim is made.
