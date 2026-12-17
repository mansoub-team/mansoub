// Presenter demo tour smoke check (openspec presenter-demo-tour tasks 2.1, 3.x, B).
// Usage: node verification/tour/tour-check.cjs [baseUrl]
// Asserts:
//   a) 1440x900 manual walk with ArrowRight through every step to the end card on /
//   b) 390x844 manual walk to step 3, no horizontal overflow
//   c) 1280x720 auto run (?auto=1) reaches the end card
//   d) Escape exits, removing tour/auto from the URL while demo=1 stays
//   e) lab race: switching preset during autoplay leaves the selected forecast
//   f) 1440 step 3: tour bar never covers the Ops map legend
//   g) 390 heat: comparison table fits its wrapper without horizontal scroll
//   zero page errors, zero non-local requests; screenshots saved to evidence.

let chromium;
let fs;
let path;

const base = (process.argv[2] || "http://127.0.0.1:8047").replace(/\/$/, "");
const outDir = `${__dirname}/../evidence/2026-12-17-presenter-demo-tour`;
const shot = (name) => path.join(outDir, `r2-${name}.png`);

const pageErrors = [];
const externalRequests = [];

async function loadDeps() {
  fs = await import("node:fs");
  path = await import("node:path");
  const playwright = await import("file:///Users/abdullah/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs");
  chromium = playwright.chromium;
}

function attachDiagnostics(page) {
  page.on("pageerror", (error) => {
    pageErrors.push(String(error));
  });
  page.on("request", (request) => {
    const url = request.url();
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      externalRequests.push(url);
      return;
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return;
    }
    if (parsed.hostname !== "127.0.0.1") {
      externalRequests.push(url);
    }
  });
}

async function waitFor(page, predicate, arg, { timeout = 60000, label = "condition" } = {}) {
  const started = Date.now();
  let lastError = null;
  while (Date.now() - started < timeout) {
    try {
      const ok = await page.evaluate(predicate, arg);
      if (ok) {
        return;
      }
    } catch (error) {
      // Navigation can destroy the execution context between polls; retry.
      lastError = error;
    }
    await page.waitForTimeout(200);
  }
  throw new Error(`Timed out waiting for ${label}${lastError ? ` (${lastError.message})` : ""}`);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function waitTourStep(page, step, pathname, timeout = 30000) {
  await waitFor(
    page,
    ([expectedStep, expectedPath]) =>
      Boolean(window.__tour) &&
      window.__tour.step === expectedStep &&
      window.location.pathname === expectedPath,
    [step, pathname],
    { timeout, label: `tour step ${step} on ${pathname}` },
  );
}

async function manualWalk() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  attachDiagnostics(page);

  await page.goto(`${base}/?demo=1&tour=0`, { waitUntil: "domcontentloaded" });
  await waitTourStep(page, 0, "/");
  const firstBar = await page.evaluate(() => {
    const bar = document.querySelector(".tour-bar");
    return {
      counter: bar?.querySelector(".tour-bar__counter")?.textContent,
      region: bar?.getAttribute("role"),
      label: bar?.getAttribute("aria-label"),
      dots: bar?.querySelectorAll(".tour-dot").length,
    };
  });
  assert(firstBar.counter === "1 / 7", `step 0 counter expected "1 / 7", got ${firstBar.counter}`);
  assert(firstBar.region === "region" && firstBar.label === "Demo tour", "bar region/label");
  assert(firstBar.dots === 7, `expected 7 progress dots, got ${firstBar.dots}`);
  await page.screenshot({ path: shot("a-01-home-1440") });

  // Step 0 -> 1 (Home -> Ops, cross-page navigation)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 1, "/flood-ops", 15000);
  await waitFor(page, () => document.body.dataset.replayDone === "1", null, {
    timeout: 90000,
    label: "ops replayDone at step 1",
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("a-02-ops-replay-1440") });

  // Step 1 -> 2 (same page, stamp focus)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 2, "/flood-ops", 15000);
  await waitFor(
    page,
    () => document.getElementById("stamp-section")?.classList.contains("tour-focus"),
    null,
    { label: "stamp-section focused on step 2" },
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("a-03-ops-cause-1440") });

  // Step 2 -> 3 (same page, response plan open + focus)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 3, "/flood-ops", 15000);
  await waitFor(
    page,
    () => {
      const plan = document.getElementById("plan-section");
      return Boolean(plan) && plan.open && plan.classList.contains("tour-focus");
    },
    null,
    { label: "plan-section open and focused on step 3" },
  );
  await page.waitForTimeout(400);
  const overlapState = await page.evaluate(() => {
    const bar = document.querySelector(".tour-bar")?.getBoundingClientRect();
    const legend = (document.querySelector(".mwb-margin") || document.querySelector(".sheet-legend"))?.getBoundingClientRect();
    return {
      barTop: bar ? bar.top : null,
      barHeight: bar ? bar.height : null,
      legendBottom: legend ? legend.bottom : null,
    };
  });
  assert(
    overlapState.barTop !== null && overlapState.legendBottom !== null,
    `missing bar/legend rects: ${JSON.stringify(overlapState)}`,
  );
  assert(
    overlapState.barTop >= overlapState.legendBottom,
    `tour bar overlaps the Ops map legend: ${JSON.stringify(overlapState)}`,
  );
  await page.screenshot({ path: shot("a-04-ops-plan-1440") });

  // Step 3 -> 4 (Ops -> Lab, cross-page)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 4, "/lab", 15000);
  await waitFor(page, () => document.body.dataset.autoplayDone === "1", null, {
    timeout: 180000,
    label: "lab autoplayDone at step 4",
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("a-05-lab-council-1440") });

  // Step 4 -> 5 (Lab -> Heat Recovery, cross-page)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 5, "/resilyx", 15000);
  await waitFor(page, () => Boolean(document.querySelector('.stamp[data-stamped="true"]')), null, {
    timeout: 90000,
    label: "resilyx stamped at step 5",
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("a-06-heat-1440") });

  // Step 5 -> 6 (end card navigates to the home cover)
  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 6, "/", 15000);
  await waitFor(
    page,
    () => {
      const bar = document.querySelector(".tour-bar");
      const end = bar?.querySelector(".tour-bar__end");
      if (!bar || !end || bar.dataset.mode !== "end") return false;
      const rect = end.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && !end.hidden;
    },
    null,
    { label: "end card visible" },
  );
  await page.waitForTimeout(400);
  const endState = await page.evaluate(() => {
    const bar = document.querySelector(".tour-bar");
    return {
      title: bar?.querySelector(".tour-bar__end-title")?.textContent,
      sub: bar?.querySelector(".tour-bar__end-sub")?.textContent,
      restart: bar?.querySelector('[data-tour="restart"]')?.textContent,
      exit: bar?.querySelector('[data-tour="exit-end"]')?.textContent,
      prev: bar?.querySelector('[data-tour="prev-end"]')?.textContent,
      path: window.location.pathname,
      tour: new URLSearchParams(window.location.search).get("tour"),
      search: window.location.search,
    };
  });
  assert(endState.title === "Many reports. One cause.", `end title: ${endState.title}`);
  assert(endState.sub === "Mansoub · AOU AI Summit 2026", `end subtitle: ${endState.sub}`);
  assert(
    endState.restart === "Restart" && endState.exit === "Exit" && endState.prev === "Prev",
    "end card buttons",
  );
  assert(endState.path === "/", `end card must end on the home page: ${endState.path}`);
  assert(endState.tour === "6", `end URL tour param: ${endState.tour}`);
  assert(endState.search.includes("demo=1"), `end URL should keep demo=1: ${endState.search}`);
  await page.screenshot({ path: shot("a-07-end-card-1440") });

  // Prev on the end card returns to step 5 (heat recovery).
  await page.click('[data-tour="prev-end"]');
  await waitTourStep(page, 5, "/resilyx", 15000);
  await page.waitForTimeout(400);

  // d) Escape exits cleanly; demo stays on.
  await page.keyboard.press("Escape");
  await waitFor(
    page,
    () => !document.querySelector(".tour-bar") && !document.body.dataset.tour,
    null,
    { label: "bar removed after Escape" },
  );
  const exitState = await page.evaluate(() => ({
    href: window.location.href,
    search: window.location.search,
    focusLeft: document.querySelectorAll(".tour-focus").length,
  }));
  assert(!exitState.search.includes("tour="), `tour param should be removed: ${exitState.href}`);
  assert(!exitState.search.includes("auto="), `auto param should be removed: ${exitState.href}`);
  assert(exitState.search.includes("demo=1"), `demo=1 should stay: ${exitState.href}`);
  assert(exitState.focusLeft === 0, "no .tour-focus left after exit");
  await page.screenshot({ path: shot("d-after-exit-1440") });

  await browser.close();
  console.log("manual 1440 walk ok", JSON.stringify({ endState, exitHref: exitState.href }));
}

async function mobileWalk() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  attachDiagnostics(page);

  await page.goto(`${base}/?demo=1&tour=0`, { waitUntil: "domcontentloaded" });
  await waitTourStep(page, 0, "/");
  const overflowAt = async (label) => {
    const metrics = await page.evaluate(() => {
      const bar = document.querySelector(".tour-bar");
      const rect = bar ? bar.getBoundingClientRect() : null;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        barLeft: rect ? rect.left : null,
        barRight: rect ? rect.right : null,
      };
    });
    assert(
      metrics.scrollWidth <= metrics.innerWidth,
      `${label}: horizontal overflow ${metrics.scrollWidth} > ${metrics.innerWidth}`,
    );
    assert(
      metrics.barLeft >= 0 && metrics.barRight <= metrics.innerWidth + 0.5,
      `${label}: bar outside viewport ${JSON.stringify(metrics)}`,
    );
  };
  await overflowAt("mobile step 0");
  await page.screenshot({ path: shot("b-01-home-390") });

  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 1, "/flood-ops", 15000);
  await waitFor(page, () => document.body.dataset.replayDone === "1", null, {
    timeout: 90000,
    label: "ops replayDone on mobile",
  });
  await overflowAt("mobile step 1");

  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 2, "/flood-ops", 15000);
  await overflowAt("mobile step 2");

  await page.keyboard.press("ArrowRight");
  await waitTourStep(page, 3, "/flood-ops", 15000);
  await overflowAt("mobile step 3");
  const mobileState = await page.evaluate(() => {
    const labels = [...document.querySelectorAll(".tour-bar__controls .tour-btn__label")].map((node) => ({
      text: node.textContent,
      display: getComputedStyle(node).display,
    }));
    return {
      step: window.__tour.step,
      labels,
      counter: document.querySelector(".tour-bar__counter")?.textContent,
    };
  });
  assert(mobileState.step === 3, `mobile expected step 3, got ${mobileState.step}`);
  assert(
    mobileState.labels.every((label) => label.display === "none"),
    `mobile controls should be icon-only: ${JSON.stringify(mobileState.labels)}`,
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("b-02-ops-plan-390") });

  await browser.close();
  console.log("manual 390 walk ok", JSON.stringify(mobileState));
}

async function autoRun() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  attachDiagnostics(page);

  const started = Date.now();
  await page.goto(`${base}/?demo=1&tour=0&auto=1`, { waitUntil: "domcontentloaded" });
  await waitTourStep(page, 0, "/");
  const autoOn = await page.evaluate(() => window.__tour.auto);
  assert(autoOn === true, "auto should be on from ?auto=1");

  await waitFor(
    page,
    () => window.__tour && window.__tour.step === 6 && document.querySelector(".tour-bar")?.dataset.mode === "end",
    null,
    { timeout: 240000, label: "auto run reaching the end card" },
  );
  const durationSec = Math.round((Date.now() - started) / 1000);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("c-auto-end-1280") });
  const endState = await page.evaluate(() => ({
    step: window.__tour.step,
    auto: window.__tour.auto,
    title: document.querySelector(".tour-bar__end-title")?.textContent,
    path: window.location.pathname,
  }));
  assert(endState.path === "/", `auto end card should be on /: ${endState.path}`);
  await browser.close();
  console.log("auto run ok", JSON.stringify({ durationSec, endState }));
}

async function labRaceCheck() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const cleanPage = await context.newPage();
  attachDiagnostics(cleanPage);
  await cleanPage.goto(`${base}/lab?demo=1&preset=dec2-replay`, { waitUntil: "domcontentloaded" });
  await waitFor(cleanPage, () => window.__labMetrics && window.__labMetrics.simCount >= 1 && window.__labMetrics.flooded !== null, null, {
    timeout: 60000,
    label: "clean dec2-replay simulation",
  });
  await waitFor(cleanPage, () => document.querySelector("#run-status")?.textContent.startsWith("Up to date"), null, {
    timeout: 30000,
    label: "clean dec2-replay up to date",
  });
  const cleanFlooded = await cleanPage.evaluate(() => window.__labMetrics.flooded);
  await cleanPage.close();

  const page = await context.newPage();
  attachDiagnostics(page);
  await page.goto(`${base}/lab?demo=1&autoplay=east-cell`, { waitUntil: "domcontentloaded" });
  await waitFor(page, () => Boolean(document.querySelector('.lab-quick__btn[data-preset="dec2-replay"]')), null, {
    timeout: 30000,
    label: "lab quick presets",
  });
  await page.waitForTimeout(2000);
  await page.click('.lab-quick__btn[data-preset="dec2-replay"]');
  await page.waitForTimeout(15000);
  const raceState = await page.evaluate(() => ({
    flooded: window.__labMetrics.flooded,
    simCount: window.__labMetrics.simCount,
    autoplayDone: document.body.dataset.autoplayDone,
    autoplayError: document.body.dataset.autoplayError,
    status: document.querySelector("#run-status")?.textContent,
  }));
  assert(
    raceState.flooded === cleanFlooded,
    `lab race flooded ${raceState.flooded} != clean dec2-replay ${cleanFlooded}: ${JSON.stringify(raceState)}`,
  );
  await page.screenshot({ path: shot("e-lab-race-1440") });
  await browser.close();
  console.log("lab race ok", JSON.stringify({ cleanFlooded, raceState }));
}

async function mobileHeatTable() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  attachDiagnostics(page);
  await page.goto(`${base}/resilyx?demo=1&autorun=1`, { waitUntil: "domcontentloaded" });
  await waitFor(page, () => document.body.dataset.runDone === "1", null, {
    timeout: 90000,
    label: "heat autorun done",
  });
  await waitFor(
    page,
    () => {
      const wrap = document.getElementById("plan-table-wrap");
      const table = document.getElementById("plan-table");
      return Boolean(wrap && !wrap.hidden && table && table.rows.length > 0);
    },
    null,
    { label: "heat comparison table rendered" },
  );
  await page.waitForTimeout(400);
  const tableState = await page.evaluate(() => {
    const wrap = document.getElementById("plan-table-wrap");
    const table = document.getElementById("plan-table");
    return {
      wrapScrollWidth: wrap.scrollWidth,
      wrapClientWidth: wrap.clientWidth,
      tableScrollWidth: table.scrollWidth,
      viewport: window.innerWidth,
      focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null,
    };
  });
  assert(
    tableState.wrapScrollWidth <= tableState.wrapClientWidth,
    `comparison table overflows wrapper at 390: ${JSON.stringify(tableState)}`,
  );
  await page.screenshot({ path: shot("g-heat-table-390") });
  await browser.close();
  console.log("mobile heat table ok", JSON.stringify(tableState));
}

async function main() {
  await loadDeps();
  fs.mkdirSync(path.join(__dirname, "..", "evidence", "2026-12-17-presenter-demo-tour"), { recursive: true });
  await manualWalk();
  await mobileWalk();
  await autoRun();
  await labRaceCheck();
  await mobileHeatTable();
  assert(pageErrors.length === 0, `page errors: ${JSON.stringify(pageErrors)}`);
  assert(externalRequests.length === 0, `non-local requests: ${JSON.stringify(externalRequests)}`);
  console.log(
    "tour-check ok",
    JSON.stringify({ pageErrors: pageErrors.length, externalRequests: externalRequests.length, outDir }),
  );
}

async function run() {
  try {
    await main();
  } catch (error) {
    console.error("tour-check FAILED:", error);
    console.error("pageErrors:", JSON.stringify(pageErrors));
    console.error("externalRequests:", JSON.stringify(externalRequests));
    process.exit(1);
  }
}

process.nextTick(() => {
  void run();
});
