/* National growth comparison and the individual count, rate and bed-day views. */
import { d3, COLOURS, decimal, precise, number } from "../config.js?v=20261204b";
import {
  frame,
  plotHeadroom,
  group,
  axes,
  support,
  drawLine,
  pointMarks,
} from "../helpers.js?v=20261204b";

export function trendChart(data, measure) {
  const rows = data.national;
  const first = rows.find((row) => row.year === 2011);
  const meta = {
    count: ["hospitalisations", "Admissions", COLOURS.blue],
    rate: ["rate_per_100k", "Population rate", COLOURS.purple],
    beds: ["bed_days", "Bed days", COLOURS.teal],
  };
  const description =
    "From 2011 to 2021, hospitalisations rose from 34,033 to 39,505, about 16%. The rate changed from 152.34 to 153.80 per 100,000, about 1%. Recorded bed days rose from 154,673 to 198,934, about 29%. Bed-day counting changed in 2015–16. The 2020 dip does not establish its cause.";
  const { svg, width, height } = frame(
    "trend-chart",
    "National hospital care, 2011–2021",
    description,
    (document.body.classList.contains("guided-story") ? 235 : 285) + plotHeadroom(90),
  );
  const margin = {
    top: 34,
    right: width < 500 ? 104 : 145,
    bottom: 36,
    left: 45,
  };
  const x = d3
    .scaleLinear()
    .domain([2011, 2021])
    .range([margin.left, width - margin.right]);
  let series;
  if (measure === "growth") {
    series = Object.entries(meta).map(([key, [field, label, colour]]) => ({
      key,
      label,
      colour,
      rows: rows.map((row) => ({
        year: row.year,
        value: (row[field] / first[field]) * 100,
      })),
    }));
  } else {
    const [field, label, colour] = meta[measure];
    series = [
      {
        key: measure,
        label,
        colour,
        rows: rows.map((row) => ({ year: row.year, value: row[field] })),
      },
    ];
    if (measure === "rate")
      series.push({
        key: "average",
        label: "3-year average",
        colour: COLOURS.grey,
        dash: "5 4",
        rows: rows.map((row) => ({ year: row.year, value: row.rate_3yr_avg })),
      });
  }
  const maximum =
    measure === "growth"
      ? 150
      : d3.max(
          series.flatMap((s) => s.rows),
          (row) => row.value,
        ) * 1.12;
  const y = d3
    .scaleLinear()
    .domain([0, maximum])
    .nice()
    .range([height - margin.bottom, margin.top]);
  axes(svg, x, y, width, height, margin, {
    yFormat:
      measure === "growth" || measure === "rate"
        ? d3.format("~g")
        : d3.format("~s"),
  });
  const base = group(svg, "base-reference");
  base
    .selectAll("line")
    .data(measure === "growth" ? [100] : [])
    .join("line")
    .attr("class", "reference")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(100))
    .attr("y2", y(100));
  drawLine(svg, "national-series", series, x, y);
  const points = series.flatMap((s) =>
    s.rows
      .filter((row) => Number.isFinite(row.value))
      .map((row) => ({
        ...row,
        key: s.key + row.year,
        series: s.key,
        label: s.label,
        colour: s.colour,
      })),
  );
  pointMarks(
    svg,
    "national-points",
    points,
    x,
    y,
    (row) =>
      `${row.label}, ${row.year}: ${decimal(row.value)}${measure === "growth" ? ", index with 2011 equal to 100" : measure === "rate" ? " per 100,000 people" : ""}`,
  );
  const labels = series
    .map((s) => ({
      ...s,
      last: s.rows.filter((row) => Number.isFinite(row.value)).at(-1),
    }))
    .sort((a, b) => a.last.value - b.last.value);
  let previousY = height - margin.bottom + 20;
  labels.forEach((s) => {
    s.labelY = Math.min(y(s.last.value), previousY - 20);
    previousY = s.labelY;
  });
  const ends = group(svg, "national-end-labels")
    .selectAll("g")
    .data(labels, (s) => s.key)
    .join("g")
    .attr("data-emphasis", (s) => s.key);
  ends
    .selectAll("line")
    .data((s) => [s])
    .join("line")
    .attr("x1", (s) => x(s.last.year) + 4)
    .attr("x2", width - margin.right + 10)
    .attr("y1", (s) => y(s.last.value))
    .attr("y2", (s) => s.labelY)
    .attr("stroke", (s) => s.colour);
  ends
    .selectAll("text")
    .data((s) => [s])
    .join("text")
    .attr("class", "direct-label")
    .attr("x", width - margin.right + 14)
    .attr("y", (s) => s.labelY + 4)
    .text((s) =>
      measure === "growth"
        ? `${s.label === "Population rate" ? "Rate" : s.label} ${Math.round(s.last.value)}`
        : s.key === "average"
          ? "3-yr average"
          : s.label === "Population rate"
            ? decimal(s.last.value)
            : d3.format("~s")(s.last.value),
    );
  const annotations = group(svg, "national-annotations");
  annotations
    .selectAll("line")
    .data([2020])
    .join("line")
    .attr("class", "reference")
    .attr("x1", x(2020))
    .attr("x2", x(2020))
    .attr("y1", margin.top)
    .attr("y2", height - margin.bottom);
  annotations
    .selectAll("text")
    .data([0])
    .join("text")
    .attr("x", margin.left)
    .attr("y", 18)
    .text(
      measure === "growth"
        ? "Index · 2011 = 100"
        : measure === "rate"
          ? "Hospitalisations per 100,000"
          : measure === "count"
            ? "Hospital admissions"
            : "Recorded patient days",
    );
  document.getElementById("trend-title").textContent = {
    growth: "Bed days rose fastest",
    rate: "The population rate ended near its 2011 level",
    count: "Admissions rose from 34,033 to 39,505",
    beds: "Recorded bed days rose 29%",
  }[measure];
  document.getElementById("trend-how").textContent =
    measure === "growth"
      ? "2011 = 100; 129 means 29% growth. The dashed marker is 2020."
      : "The vertical axis starts at zero. The marker is 2020." +
        (measure === "rate"
          ? " Slate-blue dashes show the centred three-year average; endpoints are unavailable."
          : "");
  support("trend-support", {
    title: "National hospital care, 2011–2021",
    description,
    rows,
    columns: [
      ["Year", (row) => row.year],
      ["Hospitalisations", (row) => number(row.hospitalisations)],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
      ["Bed days", (row) => number(row.bed_days)],
      ["3-year rate average", (row) => precise(row.rate_3yr_avg)],
      [
        "Admission index, 2011 = 100",
        (row) => precise((row.hospitalisations / first.hospitalisations) * 100),
      ],
      [
        "Rate index, 2011 = 100",
        (row) => precise((row.rate_per_100k / first.rate_per_100k) * 100),
      ],
      [
        "Bed-day index, 2011 = 100",
        (row) => precise((row.bed_days / first.bed_days) * 100),
      ],
    ],
    files: ["national"],
    unit:
      measure === "growth"
        ? "index: 2011 = 100"
        : measure === "rate"
          ? "per 100,000 people"
          : "counts",
  });
}
