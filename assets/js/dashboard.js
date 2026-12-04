/* Load the data and connect each question to its own chart controls. */
import { loadData } from "./data.js?v=20261204b";
import { announce, hideTip, resetChartFocus } from "./helpers.js?v=20261204b";
import { setupStory } from "./story.js?v=20261204d";
import { setupNavigation } from "./navigation.js?v=20261204b";
import { setupViewportFit } from "./viewport-fit.js?v=20261204b";
import { ageChart } from "./charts/agesex.js?v=20261204b";
import { ageContext } from "./charts/age-context.js?v=20261204b";
import { remoteChart } from "./charts/remote.js?v=20261204b";
import { roadCharts } from "./charts/road.js?v=20261204g";
import { chartExtensions } from "./charts/extensions.js";

let data;
const state = {
  trend: "growth",
  jurisdiction: "NT",
  stateYear: 2021,
  ageYear: 2021,
  remote: "change",
  roadJurisdiction: "Australia",
  roadYear: 2021,
  linked: false,
};
const ageDetails = document.getElementById("age-detail");
const fnAgeDetails = document.getElementById("fn-age-comparison");
const fnDetails = document.getElementById("fn-comparison");
const shareDetails = document.getElementById("road-share-comparison");
let wide = innerWidth >= 1100;
fnDetails.open = shareDetails.open = wide;
const viewportFit = setupViewportFit(() => render(false));
const story = setupStory((id) => {
  render();
  if (id === "overview") animateOverviewFigures();
});
const navigation = setupNavigation(() => {
  hideTip();
  viewportFit.layoutMenu();
});

function selectState(jurisdiction, year) {
  state.jurisdiction = jurisdiction;
  state.stateYear = year;
  state.linked = true;
  render();
  announce(document.getElementById("state-readout").textContent);
}
function render(fit = true) {
  if (!data) return;
  resetChartFocus();
  hideTip();
  // Hidden questions have no measurable width. Draw only the active one.
  switch (story.current()) {
    case "national":
      chartExtensions.trendChart?.(data, state.trend);
      chartExtensions.nationalContext?.(data);
      break;
    case "states":
      document.getElementById("linked-state-card").hidden =
        !state.linked && !wide;
      chartExtensions.stateCharts?.(
        data,
        { jurisdiction: state.jurisdiction, year: state.stateYear },
        selectState,
      );
      break;
    case "age":
      ageContext(data, state.ageYear);
      if (ageDetails.open) ageChart(data, state.ageYear);
      break;
    case "first-nations":
      remoteChart(data, state.remote);
      if (fnDetails.open) chartExtensions.firstNationsCharts?.(data);
      if (fnAgeDetails.open) chartExtensions.firstNationsAgeChart?.(data);
      break;
    case "road-users":
      roadCharts(data, state.roadJurisdiction, state.roadYear);
      break;
  }
  if (fit) viewportFit.schedule();
}
function showPendingCharts() {
  const plots = {
    trendChart: ["trend-chart"],
    nationalContext: ["growth-chart", "stay-chart"],
    stateCharts: ["states-chart", "state-trend-chart"],
    firstNationsCharts: ["fn-chart", "ratio-chart"],
    firstNationsAgeChart: ["fn-age-chart"],
  };
  for (const [renderer, ids] of Object.entries(plots)) {
    if (chartExtensions[renderer]) continue;
    for (const id of ids) {
      const message = document.createElement("p");
      message.className = "chart-loading";
      message.textContent = "This chart is awaiting integration.";
      document.getElementById(id).replaceChildren(message);
    }
  }
}

async function start() {
  const message = document.getElementById("load-status");
  message.textContent = "Loading the chart data…";
  document.getElementById("data-error").hidden = true;
  document.querySelectorAll("[data-controls]").forEach((control) => {
    control.disabled = true;
  });
  try {
    data = await loadData();
    updateOverview(data);
    document.getElementById("dashboard-content").hidden = false;
    render();
    document.querySelectorAll("[data-controls]").forEach((control) => {
      control.disabled = false;
    });
    document.querySelectorAll("[data-trend] button, button[data-trend]").forEach((button) => {
      button.disabled = !chartExtensions.trendChart;
    });
    message.textContent = "";
    document.body.dataset.ready = "true";
  } catch (error) {
    document.getElementById("data-error").hidden = false;
    message.textContent = "";
    document.body.dataset.ready = "error";
    console.error("Chart data could not load:", error.message);
  }
}
document.getElementById("retry-data").addEventListener("click", start);
function choose(buttons, attribute, apply) {
  document.querySelectorAll(buttons).forEach((button) =>
    button.addEventListener("click", () => {
      document
        .querySelectorAll(buttons)
        .forEach((node) =>
          node.setAttribute("aria-pressed", String(node === button)),
        );
      apply(button.dataset[attribute]);
      render();
      const plot = button.closest(".chart-card")?.querySelector(".plot");
      if (plot && !motion.checked && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        plot.getAnimations().forEach((animation) => animation.cancel());
        plot.animate([{ opacity: 0.35 }, { opacity: 1 }], {
          duration: 250,
          easing: "ease-out",
        });
      }
      announce(button.textContent.trim() + " selected.");
    }),
  );
}
choose("[data-trend]", "trend", (value) => {
  state.trend = value;
});
choose("[data-remote]", "remote", (value) => {
  state.remote = value;
});
document.getElementById("age-year").addEventListener("input", (event) => {
  state.ageYear = Number(event.target.value);
  render();
  announce("Age and sex views updated to " + state.ageYear + ".");
});
document
  .getElementById("road-jurisdiction")
  .addEventListener("change", (event) => {
    state.roadJurisdiction = event.target.value;
    render();
    announce("Road-user charts updated to " + state.roadJurisdiction + ".");
  });
document.getElementById("road-year").addEventListener("input", (event) => {
  state.roadYear = Number(event.target.value);
  render();
  announce("Road-user year marker updated to " + state.roadYear + ".");
});
for (const detail of [ageDetails, fnDetails, fnAgeDetails, shareDetails]) {
  detail.addEventListener("toggle", () => {
    if (detail.open) render();
  });
}

let lastOpener;
document.querySelectorAll("[data-dialog]").forEach((button) =>
  button.addEventListener("click", () => {
    lastOpener = button.closest(".sidebar")
      ? document.getElementById("menu-toggle")
      : button;
    document.getElementById(button.dataset.dialog).showModal();
    navigation.close();
  }),
);
document
  .querySelectorAll("[data-close-dialog]")
  .forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()),
  );
document
  .querySelectorAll("dialog")
  .forEach((dialog) =>
    dialog.addEventListener("close", () =>
      lastOpener?.focus({ preventScroll: true }),
    ),
  );
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#about"]');
  if (link) {
    event.preventDefault();
    lastOpener = link;
    document.getElementById("method-dialog").showModal();
  }
});
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem("n3rds-display") || "{}");
} catch {
  /* Preferences are optional. */
}
const textures = document.getElementById("texture-option");
const motion = document.getElementById("motion-option");
textures.checked = Boolean(saved.textures);
motion.checked =
  saved.motion ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
function displayOptions() {
  document.body.classList.toggle("textures", textures.checked);
  document.body.classList.toggle("reduce-motion", motion.checked);
  try {
    localStorage.setItem(
      "n3rds-display",
      JSON.stringify({ textures: textures.checked, motion: motion.checked }),
    );
  } catch {
    /* Continue without storage. */
  }
  render();
}
textures.addEventListener("change", displayOptions);
motion.addEventListener("change", displayOptions);
displayOptions();
window.addEventListener("resize", () => {
  const isWide = innerWidth >= 1100;
  if (wide === isWide) return;
  wide = isWide;
  fnDetails.open = shareDetails.open = wide;
});
showPendingCharts();
start();
let figureFrame;
function animateOverviewFigures() {
  cancelAnimationFrame(figureFrame);
  if (story.current() !== "overview" || motion.checked ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const figures = ["change-count", "change-value", "change-beds"].map((id) => {
    const element = document.getElementById(id);
    const existing = element.querySelector("[aria-hidden]");
    const final = existing?.dataset.final ?? element.textContent;
    const accessible = Object.assign(document.createElement("span"), {
      className: "sr-only",
      textContent: final,
    });
    const visible = document.createElement("span");
    visible.setAttribute("aria-hidden", "true");
    visible.dataset.final = final;
    visible.textContent = "+0.0%";
    element.replaceChildren(accessible, visible);
    return { visible, final };
  });
  const format = window.d3.format("+.1f");
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / 650);
    for (const { visible, final } of figures) {
      visible.textContent = progress === 1 ? final :
        format(parseFloat(final) * (1 - (1 - progress) ** 3)) + "%";
    }
    if (progress < 1) figureFrame = requestAnimationFrame(tick);
  }
  figureFrame = requestAnimationFrame(tick);
}

function updateOverview(data) {
  const first = data.national.find((row) => row.year === 2011);
  const last = data.national.find((row) => row.year === 2021);
  const peak = data.states
    .filter((row) => row.year === 2021)
    .sort((a, b) => b.rate_per_100k - a.rate_per_100k)[0];
  const ratio = data.ratios.find((row) => row.year === 2021);
  const decimal = window.d3.format(",.1f");
  const change = (last, first) =>
    window.d3.format("+.1f")((last / first - 1) * 100) + "%";
  document.getElementById("metric-count").textContent = window.d3.format(",")(
    last.hospitalisations,
  );
  document.getElementById("metric-rate").textContent = decimal(
    last.rate_per_100k,
  );
  document.getElementById("metric-state").replaceChildren(
    document.createTextNode(peak.state + " "),
    Object.assign(document.createElement("span"), {
      textContent: decimal(peak.rate_per_100k),
    }),
  );
  document
    .getElementById("metric-ratio")
    .replaceChildren(
      document.createTextNode(decimal(ratio.rate_ratio)),
      Object.assign(document.createElement("span"), { textContent: "×" }),
    );
  document.getElementById("rate-context").textContent =
    decimal(first.rate_per_100k) + " in 2011";
  document.getElementById("state-context").textContent =
    "About " +
    decimal(peak.rate_per_100k / last.rate_per_100k) +
    "× the national rate";
  document.getElementById("ratio-context").textContent = "0.97× in 2011";
  document.getElementById("change-count").textContent = change(
    last.hospitalisations,
    first.hospitalisations,
  );
  document.getElementById("change-value").textContent = change(
    last.rate_per_100k,
    first.rate_per_100k,
  );
  document.getElementById("change-beds").textContent = change(
    last.bed_days,
    first.bed_days,
  );
  animateOverviewFigures();
  const labels = {
    national: "National annual figures",
    states: "State annual figures",
    ages: "Age and sex",
    firstNations: "First Nations annual figures",
    ratios: "Rate ratios",
    remoteGroups: "First Nations remoteness",
    remote: "National remoteness",
    firstNationsAge: "First Nations age comparison",
    road: "National road users",
    stateRoad: "State road users",
  };
  import("./config.js").then(({ FILES }) => {
    const list = document.getElementById("all-downloads");
    list.replaceChildren();
    for (const [key, file] of Object.entries(FILES)) {
      const a = document.createElement("a");
      a.href = "data/processed/" + file;
      a.download = "";
      a.textContent = labels[key];
      list.append(a);
    }
  });
}
