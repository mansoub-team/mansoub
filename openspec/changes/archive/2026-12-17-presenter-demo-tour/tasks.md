## 1. Tour module
- [x] 1.1 Create `frontend/shared/tour.js` (step table, URL state, navigation, ready/dwell logic, keyboard, exit) and `frontend/shared/tour.css` (bar, progress dots, `.tour-focus`, reduced motion, phone layout) per design.md.
- [x] 1.2 Load tour.js/tour.css on home, ops, lab, resilyx pages; reserve bottom space when `body[data-tour]` is set.
- [x] 1.3 Add entry points: cover link "Present the demo", Settings drawer "Start the demo tour".

## 2. Verification
- [x] 2.1 Add `verification/tour/tour-check.cjs` (Playwright): manual walk with ArrowRight at 1440 and 390, auto run to end card at 1280×720, Escape exit, zero non-local requests, zero page errors.
- [x] 2.2 Update `docs/18-showcase-script.md` and README with the one-link demo.

## 3. UI audit fixes
- [x] 3.1 P0 Lab: abort council + clear queue on every scenario change; reject stale responses by run id (lab.js ~354, ~928).
- [x] 3.2 P0 Lab: set autoplayDone only after successful simulate + consensus rendered; on failure show error in view with Retry (lab.js ~1013).
- [x] 3.3 P1 Ops: hold diagnosis ~3 s before trucks/plan appear (ops.js ~821-835); keep "City Center · 40%" label on fault marker (map.js ~1384); lead diagnosis with "6 of 7 located reports across 4 places" (ops.js ~569).
- [x] 3.4 P1 Ops: opening #plan-section scrolls its heading into view below sticky controls.
- [x] 3.5 P1 Heat: after run, reveal #plan-selection; no focus jump to Run on autorun; autorun poll has a failure exit (resilyx.js ~679, ~741).
- [x] 3.6 P1 Lab: non-baseline presets say "Compare with the 2 Dec replay" (lab.js ~862).
- [x] 3.7 P1 Map 390: drawer anchor above Leaflet zoom controls (map.css ~362).
- [x] 3.8 P2 Map layers toggle: white text on expanded hover; Esc closes and restores focus (map.css ~401, ~1607).
- [x] 3.9 P2 Heat: evidence buttons move focus/scroll to target headings (tabindex=-1) (resilyx.js ~492); comparison table wraps on phones (resilyx.css ~481).
- [x] 3.10 P2 Demo switch: turning off on a ?demo=1 URL strips the param before reload (shell.js ~222).
- [x] 3.11 P2 Lab council labels: "4 voting agents agree · 1 moderator"; visible "Scripted council" label in recorded playback.
- [x] 3.12 P3 Ops map legend while replaying: "Waiting for reported depths" (map.js ~1941).
