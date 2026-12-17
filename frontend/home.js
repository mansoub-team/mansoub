import { mountShell } from "/static/shared/shell.js";

mountShell({ page: "home" });

// Match the schematic overlay to the local New Cairo street crop.
async function drawStreets() {
  const response = await fetch("/static/basemap/streets.geojson");
  const { features } = await response.json();
  const ctx = document.getElementById("streets").getContext("2d");
  ctx.scale(2, 2);
  ctx.lineJoin = "round";
  const roads = new Path2D();
  const major = new Path2D();
  for (const { properties, geometry } of features) {
    const path = ["motorway", "trunk", "primary", "secondary"].includes(properties.class) ? major : roads;
    geometry.coordinates.forEach(([lon, lat], index) => {
      const x = (lon - 31.41) * 4600;
      const y = (30.066 - lat) * 5400;
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.2;
  ctx.stroke(roads);
  ctx.lineWidth = 4;
  ctx.stroke(major);
}

async function bindReports() {
  const response = await fetch("/static/demo/fixtures/incidents_replay_2026-12-02.json");
  const { reports } = await response.json();
  const buttons = [...document.querySelectorAll(".location")];
  const texts = buttons.map((button) => reports.find((report) => report.id === button.dataset.report).text);
  const routes = document.querySelectorAll(".routes path");
  let current = 0;
  function select(index) {
    current = index;
    const button = buttons[index];
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    routes.forEach((path, i) => path.classList.toggle("selected", i === index));
    document.getElementById("place").textContent = button.textContent;
    document.getElementById("report").textContent = texts[index];
  }
  select(0);
  buttons.forEach((button, index) => button.addEventListener("click", () => select(index)));
  document.getElementById("next").addEventListener("click", () => select((current + 1) % buttons.length));
}

const [streets, reports] = await Promise.allSettled([drawStreets(), bindReports()]);
if (streets.status === "rejected") document.getElementById("streets").remove();
if (reports.status === "rejected") {
  document.getElementById("next").hidden = true;
  for (const button of document.querySelectorAll(".location")) button.disabled = true;
}
