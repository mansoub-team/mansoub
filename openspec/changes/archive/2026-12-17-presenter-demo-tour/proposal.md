## Why

The team presents Mansoub live to judges. Today the presenter juggles three tabs, remembers which button to press on each page and narrates over idle screens. One mistake on stage (wrong tab, live network, forgotten click) breaks the story. A single guided demo removes that risk and doubles as an unattended kiosk/video loop.

## What Changes

- Add a cross-page **demo tour**: a fixed presenter bar that walks Home → Ops replay → diagnosis → response plan → Scenario Lab council → Heat Recovery → end card.
- Two modes: **manual** (presenter advances with Next / arrow keys / a clicker's PageDown) and **auto** (advances by itself when each page signals it is done, then a short dwell).
- The tour always runs on the existing offline demo mode (recorded fixtures, zero network).
- Entry points: a "Present the demo" link on the cover and a "Start the demo tour" action in the Settings drawer. Deep links: `/?demo=1&tour=0` and `/?demo=1&tour=0&auto=1`.
- Fix the ranked UI problems found in the advisor audit (see tasks section 3).

## Capabilities

### New Capabilities
- `demo-tour`: a guided, offline, cross-page presentation of the flood story.

### Modified Capabilities

None. Existing `?autoplay` / `?autorun` paths keep working unchanged.

## Impact

Static frontend only: new `frontend/shared/tour.js` and `tour.css`, one script/link tag per page, two entry links, small completion hooks reuse existing `data-*` signals. No API, no new dependency, static Cloudflare build unaffected (files are copied with `frontend/`).
