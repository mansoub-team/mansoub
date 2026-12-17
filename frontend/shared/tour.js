/* Presenter demo tour. One ES module, self-initialising and completely inert
 * unless ?tour=<index> is in the URL. State lives in the URL:
 *   tour=<index> [auto=1] demo=1
 * See openspec/changes/presenter-demo-tour/design.md for the contract. */

const SVG_NS = "http://www.w3.org/2000/svg";
const READY_POLL_MS = 250;
const FAIL_TIMEOUT_MS = 90000;
const HOME_NEXT_CLICK_MS = 2500;
const FOCUS_TARGETS = Object.freeze({ 2: "stamp-section", 3: "plan-section", 5: "plan-selection" });

const STEPS = Object.freeze([
  Object.freeze({
    index: 0,
    page: "/",
    query: "",
    title: "Many reports",
    caption: "Residents report flooding in four unrelated places.",
    ready: null,
    enter: null,
    dwell: 9000,
  }),
  Object.freeze({
    index: 1,
    page: "/flood-ops",
    query: "autoplay=1",
    title: "The agent reads every report",
    caption: "It asks: which basin? which pump station does it drain to?",
    ready: () => document.body.dataset.replayDone === "1",
    enter: null,
    dwell: 1500,
  }),
  Object.freeze({
    index: 2,
    page: "/flood-ops",
    query: "autoplay=1",
    title: "One cause",
    caption: "Eight reconstructed reports. Seven located. Six trace to one station across four areas.",
    ready: () => document.body.dataset.replayDone === "1",
    enter: () => {
      const target = document.getElementById("stamp-section");
      if (!target) {
        return;
      }
      target.classList.add("tour-focus");
      target.scrollIntoView({
        block: "center",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    dwell: 8000,
  }),
  Object.freeze({
    index: 3,
    page: "/flood-ops",
    query: "autoplay=1",
    title: "The response plan",
    caption: "25 suction trucks across five locations. A proposed response for human review.",
    ready: () => document.body.dataset.replayDone === "1",
    enter: () => {
      const target = document.getElementById("plan-section");
      if (!target) {
        return;
      }
      if (target.tagName === "DETAILS") {
        target.open = true;
      }
      target.classList.add("tour-focus");
      target.scrollIntoView({
        block: "center",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    dwell: 8000,
  }),
  Object.freeze({
    index: 4,
    page: "/lab",
    query: "autoplay=east-cell",
    title: "What if the storm was worse?",
    caption: "A scripted council of five agents debates a heavier storm on the same network.",
    ready: () => document.body.dataset.autoplayDone === "1",
    enter: null,
    dwell: 5000,
  }),
  Object.freeze({
    index: 5,
    page: "/resilyx",
    query: "autorun=1",
    title: "Same method, another hazard",
    caption: "A heatwave knocks out services. Four recovery plans compete; one goes to human review.",
    ready: () => document.body.dataset.runDone === "1",
    enter: () => {
      const target = document.getElementById("plan-selection");
      if (!target) {
        return;
      }
      target.classList.add("tour-focus");
      target.scrollIntoView({
        block: "center",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    dwell: 6000,
  }),
  Object.freeze({
    index: 6,
    page: "/",
    query: "",
    title: "Many reports. One cause.",
    caption: "Mansoub · AOU AI Summit 2026",
    ready: null,
    enter: null,
    dwell: 0,
  }),
]);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) {
        continue;
      }
      if (key === "class") {
        node.className = value;
      } else if (key === "text") {
        node.textContent = value;
      } else if (key === "dataset") {
        for (const [dk, dv] of Object.entries(value)) {
          node.dataset[dk] = String(dv);
        }
      } else if (key === "hidden" && value === true) {
        node.hidden = true;
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  for (const child of children) {
    if (child !== null && child !== undefined && child !== false) {
      node.append(child);
    }
  }
  return node;
}

function svgIcon(kind) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "tour-btn__icon");

  const add = (tag, attrs) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    svg.append(node);
  };

  if (kind === "prev") {
    add("path", {
      d: "M12.5 4.5 7 10l5.5 5.5",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
  } else if (kind === "next") {
    add("path", {
      d: "M7.5 4.5 13 10l-5.5 5.5",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
  } else if (kind === "play") {
    add("path", {
      d: "M6.5 4.2v11.6L16 10z",
      fill: "currentColor",
      stroke: "none",
    });
  } else if (kind === "pause") {
    add("path", {
      d: "M7 4.5v11M13 4.5v11",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.4",
      "stroke-linecap": "round",
    });
  } else {
    add("path", {
      d: "M5 5l10 10M15 5 5 15",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
    });
  }
  return svg;
}

function normalizePath(pathname) {
  let path = pathname || "/";
  if (path.length > 1) {
    path = path.replace(/\/+$/, "");
  }
  if (path === "/home" || path === "/home.html" || path === "/index.html") {
    return "/";
  }
  return path || "/";
}

function prefersReducedMotion() {
  const motion = document.documentElement.dataset.motion;
  if (motion === "reduced" || motion === "reduce") {
    return true;
  }
  if (motion === "full") {
    return false;
  }
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pageSignalsFailure() {
  const page = normalizePath(window.location.pathname);
  if (page === "/flood-ops") {
    const error = document.getElementById("replay-error");
    return Boolean(error && !error.hidden);
  }
  if (page === "/lab") {
    return document.body.dataset.autoplayError === "1";
  }
  if (page === "/resilyx") {
    return document.body.dataset.runError === "1";
  }
  return false;
}

function pageHandlesEscape() {
  if (document.querySelector('.settings-drawer:not([hidden]), .settings-drawer[data-open="true"], dialog[open]')) {
    return true;
  }
  const layersPanel = document.getElementById("mwb-panel");
  if (layersPanel && !layersPanel.hidden) {
    return true;
  }
  if (document.querySelector('.lab-tool[aria-pressed="true"]')) {
    return true;
  }
  const drawHint = document.getElementById("draw-hint");
  return Boolean(drawHint && !drawHint.hidden);
}

function buildStepUrl(step, autoOn) {
  const params = new URLSearchParams(step.query || "");
  params.set("demo", "1");
  params.set("tour", String(step.index));
  if (autoOn) {
    params.set("auto", "1");
  }
  return `${step.page}?${params.toString()}`;
}

function isTypingTarget(node) {
  if (!node || typeof node.closest !== "function") {
    return false;
  }
  if (node.isContentEditable) {
    return true;
  }
  // Leaflet uses arrows to pan and Escape to cancel drawing.
  if (node.closest("input, textarea, select, [contenteditable], .leaflet-container, .mwb-root")) {
    return true;
  }
  const tag = node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function initTour() {
  const initialParams = new URLSearchParams(window.location.search);
  if (!initialParams.has("tour")) {
    return;
  }

  // The tour always runs on recorded fixtures; make sure demo=1 is in the URL
  // before the page's own modules fetch anything.
  if (initialParams.get("demo") !== "1") {
    initialParams.set("demo", "1");
    window.location.replace(`${window.location.pathname}?${initialParams.toString()}${window.location.hash}`);
    return;
  }

  const requested = Number.parseInt(initialParams.get("tour") || "0", 10);
  let stepIndex = Number.isFinite(requested) ? Math.min(STEPS.length - 1, Math.max(0, requested)) : 0;
  let autoOn = initialParams.get("auto") === "1";
  let active = true;
  let navigating = false;
  let readyNow = false;
  let enterApplied = false;
  let pendingAdvance = false;
  let failed = false;
  let readyTimer = null;
  let failTimer = null;
  let autoDwellTimer = null;
  let autoClickTimer = null;
  let focusTarget = null;
  let barObserver = null;

  const bar = el("section", {
    class: "tour-bar",
    role: "region",
    "aria-label": "Demo tour",
    dataset: { mode: "tour", step: "0", auto: "off" },
  });

  const counter = el("span", { class: "tour-bar__counter", "aria-hidden": "true" });
  const stepStatus = el("span", { class: "sr-only" });
  const dots = el("span", { class: "tour-bar__dots", "aria-hidden": "true" });
  const dotNodes = STEPS.map(() => {
    const dot = el("span", { class: "tour-dot" });
    dots.append(dot);
    return dot;
  });
  const meta = el("div", { class: "tour-bar__meta" }, counter, dots);

  const titleEl = el("h2", { class: "tour-bar__title" });
  const captionEl = el("p", { class: "tour-bar__caption" });
  const copy = el("div", { class: "tour-bar__copy", "aria-live": "polite" }, stepStatus, titleEl, captionEl);

  const prevLabel = el("span", { class: "tour-btn__label", text: "Prev" });
  const prevBtn = el(
    "button",
    { type: "button", class: "tour-btn tour-btn--nav", "aria-label": "Previous step", dataset: { tour: "prev" } },
    svgIcon("prev"),
    prevLabel,
  );

  const playLabel = el("span", { class: "tour-btn__label", text: "Play" });
  const playIconHost = el("span", { class: "tour-btn__icon-host", "aria-hidden": "true" }, svgIcon("play"));
  const playBtn = el(
    "button",
    {
      type: "button",
      class: "tour-btn tour-btn--play",
      "aria-pressed": "false",
      "aria-label": "Play auto tour",
      dataset: { tour: "play" },
    },
    playIconHost,
    playLabel,
  );

  const nextLabel = el("span", { class: "tour-btn__label", text: "Next" });
  const nextBtn = el(
    "button",
    { type: "button", class: "tour-btn tour-btn--nav", "aria-label": "Next step", dataset: { tour: "next" } },
    nextLabel,
    svgIcon("next"),
  );

  const exitBtn = el(
    "button",
    { type: "button", class: "tour-btn tour-btn--icon", "aria-label": "Exit tour", dataset: { tour: "exit" } },
    svgIcon("close"),
  );

  const controls = el("div", { class: "tour-bar__controls" }, prevBtn, playBtn, nextBtn, exitBtn);

  const endTitle = el("h2", { class: "tour-bar__end-title", tabindex: "-1", text: STEPS[6].title });
  const endSub = el("p", { class: "tour-bar__end-sub", text: STEPS[6].caption });
  const endPrevBtn = el("button", {
    type: "button",
    class: "tour-btn",
    "aria-label": "Previous step",
    dataset: { tour: "prev-end" },
    text: "Prev",
  });
  const restartBtn = el("button", {
    type: "button",
    class: "tour-btn tour-btn--primary",
    "aria-label": "Restart tour",
    dataset: { tour: "restart" },
    text: "Restart",
  });
  const endExitBtn = el("button", {
    type: "button",
    class: "tour-btn",
    "aria-label": "Exit tour",
    dataset: { tour: "exit-end" },
    text: "Exit",
  });
  const endCard = el(
    "div",
    { class: "tour-bar__end", "aria-live": "polite", hidden: true },
    el("div", { class: "tour-bar__end-copy" }, endTitle, endSub),
    el("div", { class: "tour-bar__end-actions" }, endPrevBtn, restartBtn, endExitBtn),
  );

  const warningLine = el("p", { class: "tour-bar__warning", text: "This step didn't finish." });
  const retryBtn = el("button", {
    type: "button",
    class: "tour-btn",
    "aria-label": "Retry this step",
    dataset: { tour: "retry" },
    text: "Retry",
  });
  const skipBtn = el("button", {
    type: "button",
    class: "tour-btn",
    "aria-label": "Skip this step",
    dataset: { tour: "skip" },
    text: "Skip",
  });
  const failExitBtn = el("button", {
    type: "button",
    class: "tour-btn",
    "aria-label": "Exit tour",
    dataset: { tour: "exit-fail" },
    text: "Exit",
  });
  const failure = el(
    "div",
    { class: "tour-bar__failure", hidden: true, role: "status" },
    warningLine,
    el("div", { class: "tour-bar__failure-actions" }, retryBtn, skipBtn, failExitBtn),
  );

  bar.append(meta, copy, controls, endCard, failure);

  function syncPlayButton() {
    playBtn.setAttribute("aria-pressed", autoOn ? "true" : "false");
    const label = autoOn ? "Pause auto tour" : "Play auto tour";
    playBtn.setAttribute("aria-label", label);
    playBtn.title = label;
    playLabel.textContent = autoOn ? "Pause" : "Play";
    playIconHost.replaceChildren(svgIcon(autoOn ? "pause" : "play"));
    bar.dataset.auto = autoOn ? "on" : "off";
  }

  function setNextBusy(busy) {
    if (busy) {
      nextBtn.disabled = true;
      nextBtn.setAttribute("aria-busy", "true");
      nextBtn.setAttribute("aria-label", "Next step, waiting for the page to finish");
      nextLabel.textContent = "Waiting";
    } else {
      nextBtn.disabled = false;
      nextBtn.removeAttribute("aria-busy");
      nextBtn.setAttribute("aria-label", "Next step");
      nextLabel.textContent = "Next";
    }
  }

  function clearFocus() {
    if (focusTarget) {
      focusTarget.classList.remove("tour-focus");
      focusTarget = null;
    }
    for (const node of document.querySelectorAll(".tour-focus")) {
      node.classList.remove("tour-focus");
    }
  }

  function updateBarHeight() {
    if (!bar.isConnected) {
      return;
    }
    const height = Math.ceil(bar.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--tour-bar-h", `${height}px`);
  }

  function clearAutoTimers() {
    if (autoDwellTimer !== null) {
      window.clearTimeout(autoDwellTimer);
      autoDwellTimer = null;
    }
    if (autoClickTimer !== null) {
      window.clearInterval(autoClickTimer);
      autoClickTimer = null;
    }
  }

  function clearReadyTimer() {
    if (readyTimer !== null) {
      window.clearInterval(readyTimer);
      readyTimer = null;
    }
  }

  function clearFailTimer() {
    if (failTimer !== null) {
      window.clearTimeout(failTimer);
      failTimer = null;
    }
  }

  function syncUrlAuto() {
    if (!active) {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    params.set("demo", "1");
    params.set("tour", String(stepIndex));
    if (autoOn) {
      params.set("auto", "1");
    } else {
      params.delete("auto");
    }
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }

  function renderStep() {
    bar.dataset.step = String(stepIndex);
    const step = STEPS[stepIndex];
    if (stepIndex === STEPS.length - 1) {
      bar.dataset.mode = "end";
      meta.hidden = true;
      copy.hidden = true;
      controls.hidden = true;
      endCard.hidden = false;
      endTitle.focus({ preventScroll: true });
      failure.hidden = true;
      updateBarHeight();
      return;
    }
    bar.dataset.mode = "tour";
    meta.hidden = false;
    copy.hidden = false;
    controls.hidden = false;
    endCard.hidden = true;
    failure.hidden = true;
    counter.textContent = `${stepIndex + 1} / ${STEPS.length}`;
    stepStatus.textContent = `Step ${stepIndex + 1} of ${STEPS.length}: `;
    for (let i = 0; i < dotNodes.length; i += 1) {
      dotNodes[i].classList.toggle("is-current", i === stepIndex);
      dotNodes[i].classList.toggle("is-done", i < stepIndex);
    }
    titleEl.textContent = step.title;
    captionEl.textContent = step.caption;
    prevBtn.disabled = stepIndex === 0;
    syncPlayButton();
    updateBarHeight();
  }

  function startFailTimer() {
    clearFailTimer();
    const step = STEPS[stepIndex];
    if (!active || !step.ready || stepIndex >= STEPS.length - 1) {
      return;
    }
    const indexAtStart = stepIndex;
    failTimer = window.setTimeout(() => {
      failTimer = null;
      if (!active || failed || stepIndex !== indexAtStart) {
        return;
      }
      const current = STEPS[stepIndex];
      if (current.ready && !current.ready()) {
        failStep();
      }
    }, FAIL_TIMEOUT_MS);
  }

  function failStep() {
    if (!active || failed || stepIndex >= STEPS.length - 1) {
      return;
    }
    failed = true;
    clearFailTimer();
    clearReadyTimer();
    clearAutoTimers();
    pendingAdvance = false;
    setNextBusy(false);
    if (autoOn) {
      autoOn = false;
      syncPlayButton();
      syncUrlAuto();
    }
    bar.dataset.state = "failed";
    copy.hidden = true;
    controls.hidden = true;
    endCard.hidden = true;
    failure.hidden = false;
    updateBarHeight();
  }

  function skipFailed() {
    if (!active || navigating || stepIndex >= STEPS.length - 1) {
      return;
    }
    goTo(stepIndex + 1);
  }

  function scheduleAuto() {
    if (!active || !autoOn || !readyNow || !enterApplied || stepIndex >= STEPS.length - 1) {
      return;
    }
    if (autoDwellTimer !== null || autoClickTimer !== null) {
      return;
    }
    const step = STEPS[stepIndex];
    const indexAtStart = stepIndex;
    if (stepIndex === 0) {
      autoClickTimer = window.setInterval(() => {
        if (!active || !autoOn || stepIndex !== 0 || !readyNow) {
          return;
        }
        const nextReport = document.getElementById("next");
        if (nextReport) {
          nextReport.click();
        }
      }, HOME_NEXT_CLICK_MS);
    }
    autoDwellTimer = window.setTimeout(() => {
      autoDwellTimer = null;
      if (autoClickTimer !== null) {
        window.clearInterval(autoClickTimer);
        autoClickTimer = null;
      }
      if (!active || !autoOn || stepIndex !== indexAtStart) {
        return;
      }
      goTo(stepIndex + 1);
    }, step.dwell);
  }

  function checkReady() {
    if (!active || navigating || failed) {
      return;
    }
    if (pageSignalsFailure()) {
      failStep();
      return;
    }
    const step = STEPS[stepIndex];
    const isReady = step.ready ? Boolean(step.ready()) : true;
    if (!isReady) {
      return;
    }
    clearFailTimer();
    if (!enterApplied) {
      enterApplied = true;
      if (step.enter) {
        step.enter();
        const focusId = FOCUS_TARGETS[stepIndex];
        focusTarget = focusId ? document.getElementById(focusId) : null;
      }
    }
    if (!readyNow) {
      readyNow = true;
      if (pendingAdvance) {
        pendingAdvance = false;
        setNextBusy(false);
        goTo(stepIndex + 1);
        return;
      }
      if (autoOn) {
        scheduleAuto();
      }
    }
  }

  function setStep(index) {
    stepIndex = index;
    failed = false;
    bar.dataset.state = "";
    failure.hidden = true;
    clearFailTimer();
    clearReadyTimer();
    clearAutoTimers();
    pendingAdvance = false;
    setNextBusy(false);
    clearFocus();
    readyNow = false;
    enterApplied = false;
    navigating = false;
    renderStep();
    if (!active) {
      return;
    }
    readyTimer = window.setInterval(checkReady, READY_POLL_MS);
    startFailTimer();
    checkReady();
  }

  function goTo(target) {
    if (!active || navigating) {
      return;
    }
    if (target < 0 || target >= STEPS.length) {
      return;
    }
    const step = STEPS[target];
    const samePage = normalizePath(window.location.pathname) === normalizePath(step.page);
    const url = buildStepUrl(step, autoOn);
    if (samePage) {
      window.history.replaceState(null, "", url);
      setStep(target);
    } else {
      navigating = true;
      window.location.assign(url);
    }
  }

  function advanceNext() {
    if (!active || navigating) {
      return;
    }
    if (stepIndex >= STEPS.length - 1) {
      return;
    }
    if (pendingAdvance) {
      return;
    }
    const target = stepIndex + 1;
    const step = STEPS[stepIndex];
    const samePage = normalizePath(window.location.pathname) === normalizePath(STEPS[target].page);
    if (samePage && step.ready && !step.ready()) {
      pendingAdvance = true;
      setNextBusy(true);
      return;
    }
    goTo(target);
  }

  function prevStep() {
    if (!active || navigating || stepIndex <= 0) {
      return;
    }
    pendingAdvance = false;
    setNextBusy(false);
    goTo(stepIndex - 1);
  }

  function setAuto(nextAuto) {
    if (!active || failed) {
      return;
    }
    autoOn = Boolean(nextAuto);
    syncPlayButton();
    syncUrlAuto();
    clearAutoTimers();
    if (autoOn && stepIndex < STEPS.length - 1 && readyNow) {
      scheduleAuto();
    }
  }

  function exitTour() {
    if (!active) {
      return;
    }
    active = false;
    navigating = false;
    pendingAdvance = false;
    clearFailTimer();
    clearReadyTimer();
    clearAutoTimers();
    clearFocus();
    if (barObserver) {
      barObserver.disconnect();
      barObserver = null;
    }
    document.removeEventListener("keydown", onKeydown, true);
    bar.remove();
    delete document.body.dataset.tour;
    document.documentElement.style.removeProperty("--tour-bar-h");
    const params = new URLSearchParams(window.location.search);
    params.delete("tour");
    params.delete("auto");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }

  function onKeydown(event) {
    if (!active || event.repeat) {
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      return;
    }
    if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) {
      return;
    }
    if (document.querySelector('.settings-drawer:not([hidden]), dialog[open]')) {
      return;
    }
    const key = event.key;
    if (failed) {
      if (key === "ArrowRight" || key === "PageDown") {
        event.preventDefault();
        skipFailed();
      } else if (key === "ArrowLeft" || key === "PageUp") {
        event.preventDefault();
        prevStep();
      } else if (key === "Escape") {
        if (pageHandlesEscape()) {
          return;
        }
        event.preventDefault();
        exitTour();
      }
      return;
    }
    if (key === "ArrowRight" || key === "PageDown") {
      event.preventDefault();
      advanceNext();
    } else if (key === "ArrowLeft" || key === "PageUp") {
      event.preventDefault();
      prevStep();
    } else if (key === "Escape") {
      if (pageHandlesEscape()) {
        return;
      }
      event.preventDefault();
      exitTour();
    } else if (key === "p" || key === "P") {
      event.preventDefault();
      setAuto(!autoOn);
    }
  }

  prevBtn.addEventListener("click", prevStep);
  endPrevBtn.addEventListener("click", prevStep);
  nextBtn.addEventListener("click", advanceNext);
  playBtn.addEventListener("click", () => {
    setAuto(!autoOn);
  });
  exitBtn.addEventListener("click", exitTour);
  endExitBtn.addEventListener("click", exitTour);
  failExitBtn.addEventListener("click", exitTour);
  retryBtn.addEventListener("click", () => {
    if (!active || !failed) {
      return;
    }
    window.location.reload();
  });
  skipBtn.addEventListener("click", () => {
    if (!active || !failed) {
      return;
    }
    skipFailed();
  });
  restartBtn.addEventListener("click", () => {
    if (!active || navigating) {
      return;
    }
    navigating = true;
    window.location.assign(buildStepUrl(STEPS[0], autoOn));
  });

  document.body.append(bar);
  document.body.dataset.tour = "on";
  document.addEventListener("keydown", onKeydown, true);

  if (typeof ResizeObserver === "function") {
    barObserver = new ResizeObserver(() => updateBarHeight());
    barObserver.observe(bar);
  }
  updateBarHeight();

  window.__tour = {
    get step() {
      return stepIndex;
    },
    get auto() {
      return autoOn;
    },
    get failed() {
      return failed;
    },
    next: advanceNext,
    prev: prevStep,
    exit: exitTour,
  };

  setStep(stepIndex);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTour, { once: true });
} else {
  initTour();
}
