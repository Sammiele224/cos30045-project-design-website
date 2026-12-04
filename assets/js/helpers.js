/* Shared SVG frames, chart reading, descriptions and exact-value tables. */
import { d3, FILES, precise } from "./config.js?v=20261204b";

const tooltip = document.getElementById("chart-tooltip");
let hideTimer;
let lastTouch = { key: "", time: 0 };
export const isDark = () =>
  document.documentElement.dataset.theme === "dark" ||
  window.matchMedia("(prefers-color-scheme: dark)").matches;
export const ink = () => (isDark() ? "#f2f5ff" : "#14213b");

export function announce(message) {
  const region = document.getElementById("chart-announcement");
  region.textContent = "";
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

export function hideTip() {
  clearTimeout(hideTimer);
  tooltip.hidden = true;
}

function showTip(element, message, event) {
  clearTimeout(hideTimer);
  tooltip.textContent = message;
  tooltip.hidden = false;
  const bounds = element.getBoundingClientRect();
  const x = event?.clientX || bounds.left + bounds.width / 2;
  const y = event?.clientY || bounds.top + bounds.height / 2;
  const tip = tooltip.getBoundingClientRect();
  tooltip.style.left =
    Math.max(10, Math.min(innerWidth - tip.width - 10, x + 14)) + "px";
  tooltip.style.top =
    Math.max(10, Math.min(innerHeight - tip.height - 10, y + 14)) + "px";
}

tooltip.addEventListener("pointerenter", () => clearTimeout(hideTimer));
tooltip.addEventListener("pointerleave", hideTip);
// WCAG 1.4.13: Escape dismisses the tooltip without moving focus.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideTip();
});
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".chart-mark, #chart-tooltip")) hideTip();
});

// Taller desktop windows give the plot more room without changing its width.
export function plotHeadroom(maximum) {
  if (innerWidth < 1000) return 0;
  const fraction = Math.min(1, Math.max(0, (innerHeight - 750) / 170));
  return Math.round(maximum * fraction);
}

export function frame(id, title, description, height, minWidth = 0) {
  const element = document.getElementById(id);
  const width = Math.max(minWidth, element.clientWidth || 540);
  const root = d3.select(element);
  root.selectAll(".chart-loading").remove();
  const svg = root
    .selectAll("svg")
    .data([id])
    .join("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("width", width)
    .attr("height", height)
    .attr("role", "group")
    .attr("aria-labelledby", `${id}-title ${id}-description`);
  svg
    .selectAll("title")
    .data([title])
    .join("title")
    .attr("id", id + "-title")
    .text((d) => d);
  svg
    .selectAll("desc")
    .data([description])
    .join("desc")
    .attr("id", id + "-description")
    .text((d) => d);
  svg.selectAll("defs").data([0]).join("defs");
  return { svg, width, height, id };
}

export function group(svg, name, transform = null) {
  return svg
    .selectAll("g." + name)
    .data([0])
    .join("g")
    .attr("class", name)
    .attr("transform", transform);
}

export function axes(svg, x, y, width, height, margin, options = {}) {
  const ticks =
    width < 480 ? [2011, 2016, 2021] : [2011, 2013, 2015, 2017, 2019, 2021];
  group(svg, "x-axis", `translate(0,${height - margin.bottom})`).call(
    d3
      .axisBottom(x)
      .tickValues(options.xTicks ?? ticks)
      .tickFormat(options.xFormat ?? d3.format("d"))
      .tickSizeOuter(0),
  );
  group(svg, "y-axis", `translate(${margin.left},0)`).call(
    d3
      .axisLeft(y)
      .ticks(options.yTicks ?? 4)
      .tickSizeOuter(0)
      .tickFormat(options.yFormat ?? d3.format("~g")),
  );
  group(svg, "grid", `translate(${margin.left},0)`).call(
    d3
      .axisLeft(y)
      .ticks(options.yTicks ?? 4)
      .tickSize(-(width - margin.left - margin.right))
      .tickFormat(""),
  );
  group(svg, "grid").lower();
}

export function patternPaint(svg, key, colour) {
  const safe = key.replace(/[^a-z0-9]/gi, "-");
  const rootId = svg.select("title").attr("id");
  const id = rootId + "-pattern-" + safe;
  const pattern = svg
    .select("defs")
    .selectAll("pattern#" + id)
    .data([0])
    .join("pattern")
    .attr("id", id)
    .attr("width", 8)
    .attr("height", 8)
    .attr("patternUnits", "userSpaceOnUse");
  pattern
    .selectAll("rect")
    .data([0])
    .join("rect")
    .attr("width", 8)
    .attr("height", 8)
    .attr("fill", colour);
  pattern
    .selectAll("path")
    .data([0])
    .join("path")
    .attr(
      "d",
      key.includes("female") || key.includes("non")
        ? "M0,0L8,8M-2,6L2,10M6,-2L10,2"
        : "M0,8L8,0M-2,2L2,-2M6,10L10,6",
    )
    .attr("stroke", "#fff")
    .attr("stroke-opacity", 0.7)
    .attr("stroke-width", 1.4);
  return document.body.classList.contains("textures") ? `url(#${id})` : colour;
}

export function textColour(fill) {
  const c = d3.color(fill).rgb();
  const channels = [c.r, c.g, c.b]
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance =
    channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? "#000000" : "#ffffff";
}

// Highlight the active mark or series. Axes and legends stay readable.
const stage = document.getElementById("story-stage");
let hoveredMark;
let focusedMark;
let emphasizedChart;

function updateEmphasis() {
  const mark = hoveredMark ?? focusedMark;
  const chart = mark?.closest(".plot > svg");
  if (emphasizedChart && emphasizedChart !== chart) {
    emphasizedChart.querySelectorAll(".deemphasized").forEach((node) => {
      node.classList.remove("deemphasized");
    });
  }
  if (chart) {
    chart.querySelectorAll("[data-emphasis]").forEach((node) => {
      node.classList.toggle("deemphasized", node.dataset.emphasis !== mark.dataset.emphasis);
    });
  }
  emphasizedChart = chart;
}

function emphasisMark(target) {
  return target instanceof Element ? target.closest("[data-emphasis]") : null;
}

stage.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const mark = emphasisMark(event.target);
  if (hoveredMark === mark) return;
  hoveredMark = mark;
  updateEmphasis();
});
stage.addEventListener("pointerout", (event) => {
  if (event.pointerType === "touch") return;
  const mark = emphasisMark(event.relatedTarget);
  if (hoveredMark === mark) return;
  hoveredMark = mark;
  updateEmphasis();
});
stage.addEventListener("focusin", (event) => {
  focusedMark = event.target.matches(":focus-visible") ? emphasisMark(event.target) : null;
  updateEmphasis();
});
stage.addEventListener("focusout", () => {
  focusedMark = null;
  updateEmphasis();
});

export function resetChartFocus() {
  hoveredMark = focusedMark = null;
  updateEmphasis();
}

export function readable(selection, label, options = {}) {
  const nodes = selection.nodes();
  const previous = nodes.indexOf(document.activeElement);
  let current = previous < 0 ? 0 : previous;
  selection
    .attr("class", function () {
      return (
        (this.getAttribute("class") ?? "").replace(/\bchart-mark\b/g, "") +
        " chart-mark"
      );
    })
    .attr("tabindex", (_, i) => (i === current ? 0 : -1))
    .attr("data-emphasis", options.emphasis ?? ((_, index) => `mark-${index}`))
    .attr("role", options.activate ? "button" : "img")
    .attr("aria-label", label)
    .on("pointerenter.read", function (event, datum) {
      if (event.pointerType !== "touch") showTip(this, label(datum), event);
    })
    .on("pointerleave.read", function () {
      if (document.activeElement !== this) hideTimer = setTimeout(hideTip, 220);
    })
    .on("focus.read", function (_, datum) {
      selection.attr("tabindex", -1);
      d3.select(this).attr("tabindex", 0);
      showTip(this, label(datum));
      announce(label(datum));
    })
    .on("blur.read", () => {
      hideTimer = setTimeout(hideTip, 180);
    })
    .on("pointerup.read", function (event, datum) {
      if (event.pointerType !== "touch") return;
      const key = label(datum);
      if (
        lastTouch.key === key &&
        Date.now() - lastTouch.time < 4000 &&
        options.activate
      )
        options.activate(datum);
      else showTip(this, key, event);
      lastTouch = { key, time: Date.now() };
    })
    .on("click.read", function (event, datum) {
      if (event.pointerType !== "touch" && options.activate)
        options.activate(datum);
    })
    .on("keydown.read", function (event, datum) {
      current = nodes.indexOf(this);
      const columns = options.columns ?? 1;
      let next = current;
      // Keep grid movement in the same row or column at an edge.
      const column = current % columns;
      if (event.key === "ArrowRight" && (columns === 1 || column < columns - 1))
        next += 1;
      if (event.key === "ArrowLeft" && (columns === 1 || column > 0)) next -= 1;
      if (event.key === "ArrowDown" && current + columns < nodes.length)
        next += columns;
      if (event.key === "ArrowUp" && current >= columns) next -= columns;
      if (event.key === "Home")
        next = columns === 1 || event.ctrlKey ? 0 : current - column;
      if (event.key === "End")
        next =
          columns === 1 || event.ctrlKey
            ? nodes.length - 1
            : Math.min(nodes.length - 1, current - column + columns - 1);
      if (["Enter", " "].includes(event.key) && options.activate) {
        event.preventDefault();
        options.activate(datum);
        return;
      }
      if (
        [
          "ArrowRight",
          "ArrowLeft",
          "ArrowDown",
          "ArrowUp",
          "Home",
          "End",
        ].includes(event.key)
      ) {
        event.preventDefault();
        nodes[Math.max(0, Math.min(nodes.length - 1, next))]?.focus();
      }
    });
  return selection;
}

export function support(id, specification) {
  const root = d3.select("#" + id);
  const actions = root
    .selectAll("div.chart-actions")
    .data([0])
    .join("div")
    .attr("class", "chart-actions");
  const description = actions
    .selectAll("details.description-details")
    .data([0])
    .join("details")
    .attr("class", "description-details");
  description
    .selectAll("summary")
    .data([0])
    .join("summary")
    .text("Describe this chart");
  description
    .selectAll("p")
    .data([specification.description])
    .join("p")
    .attr("class", "chart-description")
    .text((d) => d);
  const details = actions
    .selectAll("details.table-details")
    .data([0])
    .join("details")
    .attr("class", "table-details");
  details
    .selectAll("summary")
    .data([0])
    .join("summary")
    .text("View data table");
  function buildTable() {
    const wrap = details
      .selectAll("div.table-scroll")
      .data([0])
      .join("div")
      .attr("class", "table-scroll")
      .attr("tabindex", 0)
      .attr("role", "region")
      .attr("aria-label", specification.title + " data table");
    const table = wrap.selectAll("table").data([0]).join("table");
    table
      .selectAll("caption")
      .data([specification.title])
      .join("caption")
      .text((d) => d);
    const head = table
      .selectAll("thead")
      .data([0])
      .join("thead")
      .selectAll("tr")
      .data([0])
      .join("tr");
    head
      .selectAll("th")
      .data(specification.columns)
      .join("th")
      .attr("scope", "col")
      .text((d) => d[0]);
    const body = table.selectAll("tbody").data([0]).join("tbody");
    body
      .selectAll("tr")
      .data(specification.rows)
      .join("tr")
      .each(function (row) {
        const cells = d3
          .select(this)
          .selectAll("th,td")
          .data(
            specification.columns.map((column, i) => ({
              value: column[1](row),
              index: i,
            })),
          );
        cells.exit().remove();
        cells
          .enter()
          .append((d) => document.createElement(d.index === 0 ? "th" : "td"))
          .merge(cells)
          .attr("scope", (d) => (d.index === 0 ? "row" : null))
          .text((d) => d.value ?? "Not reported");
      });
  }
  // Tables are built on demand and refreshed only while open.
  details.on("toggle.table", function () {
    if (this.open) buildTable();
  });
  if (details.property("open")) buildTable();
  const source = root
    .selectAll("p.source-note")
    .data([0])
    .join("p")
    .attr("class", "source-note");
  source.selectAll("*").remove();
  source
    .append("span")
    .text(
      "BITRE / AIHW · " + (specification.unit ?? "per 100,000 people") + " · ",
    );
  source.append("a").attr("href", "#about").text("ABS population notes");
  for (const file of specification.files) {
    source.append("span").text(" · ");
    source
      .append("a")
      .attr("href", "data/processed/" + FILES[file])
      .attr("download", "")
      .text(
        "CSV" +
          (specification.files.length > 1
            ? " (" +
              (file === "stateRoad"
                ? "states"
                : file === "road"
                  ? "national"
                  : file) +
              ")"
            : ""),
      );
  }
}

export const rateColumns = [
  ["Year", (row) => row.year],
  ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
];

export function drawLine(svg, name, series, x, y) {
  const line = d3
    .line()
    .defined((row) => Number.isFinite(row.value))
    .x((row) => x(row.year))
    .y((row) => y(row.value));
  group(svg, name)
    .selectAll("path")
    .data(series, (s) => s.key)
    .join("path")
    .attr("class", "series-line")
    .attr("data-emphasis", (item) => series.length > 1 ? item.key : null)
    .attr("stroke", (s) => s.colour)
    .attr("stroke-dasharray", (s) => s.dash ?? null)
    .attr("d", (s) => line(s.rows));
}

export function pointMarks(svg, name, rows, x, y, label) {
  const layer = group(svg, name);
  layer
    .selectAll("circle.visible-point")
    .data(rows, (row) => row.key)
    .join("circle")
    .attr("class", "visible-point")
    .attr("data-emphasis", (row) => row.series ?? row.key)
    .attr("cx", (row) => x(row.year))
    .attr("cy", (row) => y(row.value))
    .attr("r", 3.2)
    .attr("fill", (row) => row.colour);
  const hit = layer
    .selectAll("circle.hit-point")
    .data(rows, (row) => row.key)
    .join("circle")
    .attr("class", "hit-point")
    .attr("cx", (row) => x(row.year))
    .attr("cy", (row) => y(row.value))
    .attr("r", 12);
  readable(hit, label, { emphasis: (row) => row.series ?? row.key });
}
