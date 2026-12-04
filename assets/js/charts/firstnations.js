/* First Nations rates, a separate ratio panel and an optional age comparison. */
import {
  d3,
  COLOURS,
  GROUPS,
  FN_AGE_ORDER,
  YEARS,
  decimal,
  precise,
  ageLabel,
} from "../config.js?v=20261204b";
import {
  frame,
  plotHeadroom,
  group,
  axes,
  drawLine,
  pointMarks,
  support,
  readable,
  patternPaint,
} from "../helpers.js?v=20261204b";

export function firstNationsCharts(data) {
  const description =
    "The First Nations rate rose from 144.77 in 2011 to 225.68 in 2021, about 56%. The non-Indigenous rate was 148.59 and 148.80 at those endpoints. Identification and population structure affect interpretation; these crude rates cannot establish causes.";
  const chart = frame(
    "fn-chart",
    "First Nations and non-Indigenous rates, 2011–2021",
    description,
    (document.body.classList.contains("compact-desktop") ? 200 : 235) + plotHeadroom(77),
  );
  const margin = { left: 42, right: 49, top: 50, bottom: 33 };
  const x = d3
    .scaleLinear()
    .domain([2011, 2021])
    .range([margin.left, chart.width - margin.right]);
  const y = d3
    .scaleLinear()
    .domain([0, 260])
    .range([chart.height - margin.bottom, margin.top]);
  axes(chart.svg, x, y, chart.width, chart.height, margin, { yTicks: 3 });
  const series = GROUPS.map((status, index) => ({
    key: status,
    label: index ? "Non-Indigenous" : "First Nations",
    colour: index ? COLOURS.purple : COLOURS.blue,
    dash: index ? "6 4" : null,
    rows: YEARS.map((year) => ({
      year,
      value:
        data.firstNations.find(
          (row) => row.status === status && row.year === year,
        )?.rate_per_100k ?? null,
    })),
  }));
  drawLine(chart.svg, "fn-lines", series, x, y);
  pointMarks(
    chart.svg,
    "fn-points",
    series.flatMap((s) =>
      s.rows
        .filter((row) => row.value != null)
        .map((row) => ({
          ...row,
          colour: s.colour,
          label: s.label,
          key: s.key + row.year,
          series: s.key,
        })),
    ),
    x,
    y,
    (row) => `${row.label}, ${row.year}: ${precise(row.value)} per 100,000`,
  );
  const legend = group(chart.svg, "fn-legend")
    .selectAll("g")
    .data(series)
    .join("g")
    .attr(
      "transform",
      (_, i) =>
        `translate(${margin.left + (chart.width < 400 ? 0 : i * 133)},${chart.width < 400 ? 13 + i * 20 : 20})`,
    );
  legend
    .selectAll("line")
    .data((s) => [s])
    .join("line")
    .attr("x2", 18)
    .attr("stroke", (s) => s.colour)
    .attr("stroke-width", 3)
    .attr("stroke-dasharray", (s) => s.dash);
  legend
    .selectAll("text")
    .data((s) => [s])
    .join("text")
    .attr("x", 24)
    .attr("y", 4)
    .text((s) => s.label);
  group(chart.svg, "fn-end-values")
    .selectAll("text")
    .data(series)
    .join("text")
    .attr("x", chart.width - margin.right + 5)
    .attr("y", (s) => y(s.rows.at(-1).value) + 4)
    .text((s) => decimal(s.rows.at(-1).value));
  support("fn-support", {
    title: "First Nations and non-Indigenous annual rates",
    description,
    rows: data.firstNations,
    columns: [
      ["Year", (row) => row.year],
      ["Status", (row) => row.status],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
    ],
    files: ["firstNations"],
  });

  const ratioDescription =
    "The First Nations rate divided by the non-Indigenous rate changed from 0.97 in 2011 to 1.52 in 2021, with a peak of 1.66 in 2020. The dashed reference at 1.00 means equal recorded rates. This panel has no area fill.";
  const ratio = frame(
    "ratio-chart",
    "First Nations to non-Indigenous rate ratio",
    ratioDescription,
    156 + plotHeadroom(77),
  );
  const rm = { left: 42, right: 45, top: 28, bottom: 31 };
  const rx = d3
    .scaleLinear()
    .domain([2011, 2021])
    .range([rm.left, ratio.width - rm.right]);
  const ry = d3
    .scaleLinear()
    .domain([0, 1.9])
    .range([ratio.height - rm.bottom, rm.top]);
  axes(ratio.svg, rx, ry, ratio.width, ratio.height, rm, { yTicks: 2 });
  group(ratio.svg, "ratio-reference")
    .selectAll("line")
    .data([1])
    .join("line")
    .attr("class", "reference")
    .attr("x1", rm.left)
    .attr("x2", ratio.width - rm.right)
    .attr("y1", ry(1))
    .attr("y2", ry(1));
  group(ratio.svg, "ratio-reference-label")
    .selectAll("text")
    .data([0])
    .join("text")
    .attr("x", rm.left + 3)
    .attr("y", 16)
    .text("1.00 = equal rates");
  drawLine(
    ratio.svg,
    "ratio-line",
    [
      {
        key: "ratio",
        colour: COLOURS.blue,
        rows: data.ratios.map((row) => ({
          year: row.year,
          value: row.rate_ratio,
        })),
      },
    ],
    rx,
    ry,
  );
  pointMarks(
    ratio.svg,
    "ratio-points",
    data.ratios.map((row) => ({
      year: row.year,
      value: row.rate_ratio,
      key: row.year,
      colour: COLOURS.blue,
    })),
    rx,
    ry,
    (row) => `${row.year}: rate ratio ${precise(row.value)}`,
  );
  group(ratio.svg, "ratio-end-label")
    .selectAll("text")
    .data([0])
    .join("text")
    .attr("x", ratio.width - rm.right + 5)
    .attr("y", ry(1.52) + 4)
    .text("1.52");
  support("ratio-support", {
    title: "First Nations rate ratio, 2011–2021",
    description: ratioDescription,
    rows: data.ratios,
    columns: [
      ["Year", (row) => row.year],
      ["First Nations rate", (row) => precise(row.fn_rate)],
      ["Non-Indigenous rate", (row) => precise(row.nonind_rate)],
      ["Rate ratio", (row) => precise(row.rate_ratio)],
    ],
    files: ["ratios"],
    unit: "unitless rate ratio",
  });
}

export function firstNationsAgeChart(data) {
  const rows = FN_AGE_ORDER.flatMap((age) =>
    GROUPS.map((status) =>
      data.firstNationsAge.find(
        (row) =>
          row.year === 2021 && row.age_group === age && row.status === status,
      ),
    ),
  );
  const description =
    "In 2021, First Nations rates are higher in the five younger age bands, while the non-Indigenous rate is higher for ages 65+. This export combines older ages into one 65+ band. Suppressed values are never treated as zero.";
  const chart = frame(
    "fn-age-chart",
    "First Nations age-specific comparison, 2021",
    description,
    335,
  );
  const { svg, width } = chart;
  const x = d3
    .scaleLinear()
    .domain([0, 500])
    .range([52, width - 48]);
  const y = d3.scaleBand().domain(FN_AGE_ORDER).range([46, 294]).padding(0.2);
  const bars = group(svg, "fn-age-bars")
    .selectAll("rect")
    .data(rows, (row) => row.age_group + row.status)
    .join("rect")
    .attr("class", "data-bar")
    .attr("x", x(0))
    .attr(
      "y",
      (row) =>
        y(row.age_group) + (row.status === GROUPS[0] ? 0 : y.bandwidth() / 2),
    )
    .attr("width", (row) =>
      row.rate_per_100k == null ? 0 : x(row.rate_per_100k) - x(0),
    )
    .attr("height", y.bandwidth() / 2 - 2)
    .attr("fill", (row) =>
      patternPaint(
        svg,
        row.status === GROUPS[0] ? "first" : "non",
        row.status === GROUPS[0] ? COLOURS.blue : COLOURS.purple,
      ),
    );
  readable(
    bars,
    (row) =>
      `${ageLabel(row.age_group)}, ${row.status}: ${precise(row.rate_per_100k)} per 100,000`,
    { columns: 2 },
  );
  group(svg, "fn-age-names")
    .selectAll("text")
    .data(FN_AGE_ORDER)
    .join("text")
    .attr("x", 44)
    .attr("y", (age) => y(age) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text(ageLabel);
  group(svg, "fn-age-values")
    .selectAll("text")
    .data(rows, (row) => row.age_group + row.status)
    .join("text")
    .attr("x", (row) => x(row.rate_per_100k ?? 0) + 5)
    .attr(
      "y",
      (row) =>
        y(row.age_group) +
        (row.status === GROUPS[0] ? 0 : y.bandwidth() / 2) +
        y.bandwidth() / 4 +
        3,
    )
    .text((row) => decimal(row.rate_per_100k));
  group(svg, "fn-age-axis", "translate(0,304)").call(
    d3
      .axisBottom(x)
      .tickValues(width < 500 ? [0, 250, 500] : [0, 100, 200, 300, 400, 500])
      .tickSizeOuter(0),
  );
  group(svg, "fn-age-key")
    .selectAll("text")
    .data(["Blue: First Nations", "Orange: non-Indigenous"])
    .join("text")
    .attr("x", 52)
    .attr("y", (_, i) => 15 + i * 17)
    .text((d) => d);
  support("fn-age-support", {
    title: "First Nations age-specific rates, 2021",
    description,
    rows,
    columns: [
      ["Age group", (row) => ageLabel(row.age_group)],
      ["Status", (row) => row.status],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
    ],
    files: ["firstNationsAge"],
  });
}
