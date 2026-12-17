## Context

Pages are separate HTML documents (`home.html`, `ops.html`, `lab.html`, `resilyx.html`) sharing `frontend/shared/*`. `demo.js` (classic script, loaded first) reads `?demo=1` and wraps `fetch` to serve recorded fixtures. Each page already has an autoplay entry and a completion signal:

| Page | Entry | Done signal |
| --- | --- | --- |
| Ops | `/flood-ops?autoplay=1` (`ops.js` main) | `document.body.dataset.replayDone === "1"` |
| Lab | `/lab?autoplay=<preset>` (`lab.js` main) | `document.body.dataset.autoplayDone === "1"` |
| Heat | `/resilyx?autorun=1` | `.stamp[data-stamped="true"]` exists |

## Goals / Non-Goals

Goals: one link runs the whole story offline; presenter can go back/forward safely; auto mode needs no hands; works at 1280×720 projector, 1440 laptop and 390 phone; keyboard and screen-reader usable.
Non-goals: no narration audio, no new page, no changes to replay/engine timing, no persistence beyond the URL.

## Decisions

1. **State lives in the URL**, not storage: `tour=<index>` and optional `auto=1`, always together with `demo=1`. Refresh-safe, linkable, no stale state. Same-page step changes use `history.replaceState`; cross-page steps use `location.assign`.
2. **One ES module** `frontend/shared/tour.js`, self-initialising and inert unless `tour` is in the URL. Loaded on the four pages with `<script type="module" src="/static/shared/tour.js">` and `<link rel="stylesheet" href="/static/shared/tour.css">`.
3. **Step table** (index, page path, query, title, caption, `ready()` condition, `enter()` side effect, `dwell` ms for auto):
   0. `/` — "Many reports" — "Residents report flooding in four unrelated places." — auto mode clicks `#next` every 2.5 s — dwell 9000.
   1. `/flood-ops` `autoplay=1` — "The agent reads every report" — "It asks: which basin? which pump station does it drain to?" — ready = replayDone — dwell 1500.
   2. `/flood-ops` `autoplay=1` — "One cause" — "Eight reconstructed reports. Seven located. Six trace to one station across four areas." — ready = replayDone; enter scrolls `#stamp-section` into view and adds `.tour-focus` — dwell 8000.
   3. `/flood-ops` `autoplay=1` — "The response plan" — "25 suction trucks across five locations. A proposed response for human review." — ready = replayDone; enter opens `#plan-section`, focuses it visually — dwell 8000.
   4. `/lab` `autoplay=east-cell` — "What if the storm was worse?" — "A scripted council of five agents debates a heavier storm on the same network." — ready = autoplayDone — dwell 5000.
   5. `/resilyx` `autorun=1` — "Same method, another hazard" — "A heatwave knocks out services. Four recovery plans compete; one goes to human review." — ready = `body[data-run-done="1"]`; enter reveals `#plan-selection` — dwell 6000.
   6. end card on the cover `/` (the headline repeats the conclusion) — "Many reports. One cause." — "Mansoub · AOU AI Summit 2026" with Restart and Exit.
   When a page's `ready()` is not yet true, Next on a same-page step waits for it (button shows a busy state, never double-fires).
4. **Presenter bar**: fixed bottom, centred, max-width 44rem, paper surface, `--shadow-lift`, `--radius-lg`. Content: step counter "2 / 7", segmented progress (one dot per step, current filled), title (semibold), caption (one line, wraps on phones), buttons Prev, Play/Pause (auto), Next, Exit (×). `role="region"` `aria-label="Demo tour"`; title+caption in an `aria-live="polite"` container. Body gets `data-tour` so pages can reserve bottom space (`padding-bottom` on scroll containers via `--tour-bar-h`).
5. **Keyboard**: ArrowRight / PageDown → next; ArrowLeft / PageUp → prev; `p` → toggle auto; Escape → exit. Ignored while focus is in input, textarea, select or contenteditable, and when a modifier key is held.
6. **Exit** removes `tour` and `auto` from the URL via `replaceState`, removes the bar and `.tour-focus`; demo mode stays on.
7. **Reduced motion**: no pulse on `.tour-focus`, instant scroll; auto dwell unchanged.
8. **Entry points**: cover gets a secondary text link "Present the demo" → `/?demo=1&tour=0` next to "Watch the replay"; Settings drawer Stage group gets a link "Start the demo tour" → `/?demo=1&tour=0&auto=1`.

## Risks / Trade-offs

- Lab council length varies with pace setting; auto mode waits on the real done signal, so it is slow but never cuts mid-sentence.
- A step fails when its page signals failure (`#replay-error` visible, `body[data-autoplay-error]`, `body[data-run-error]`) or is not ready after 90 s. The tour pauses and offers Retry, Skip and Exit; it never shows a success caption over a failure.
- Escape is left to open drawers, the map layers panel and drawing tools before it exits the tour. Key repeat is ignored.
- On desktop the `.sheet` shrinks by the bar height so map legends stay visible.
- The bar can cover bottom content; mitigated by `--tour-bar-h` padding and compact height (≤ 72 px desktop).
- Static build: `tour.js` ships with `frontend/`; `demo=1` is forced there anyway.
