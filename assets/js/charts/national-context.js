/* Two complementary comparisons, calculated from the national CSV. */
import { d3, COLOURS, precise, decimal, number } from "../config.js?v=20261204b";
import { frame, plotHeadroom, group, readable, support } from "../helpers.js?v=20261204b";

export function nationalContext(data) {
  const first = data.national.find((row) => row.year === 2011);
  const last = data.national.find((row) => row.year === 2021);
  const rows = [
    ["Bed days", "bed_days", COLOURS.teal],
    ["Admissions", "hospitalisations", COLOURS.blue],
    ["Population", "population", COLOURS.grey],
    ["Population rate", "rate_per_100k", COLOURS.purple],
  ].map(([label, field, colour]) => ({
    label,
    colour,
    first: first[field],
    last: last[field],
    change: (last[field] / first[field] - 1) * 100,
  }));
  const description =
    "Percentage change between 2011 and 2021: recorded bed days grew about 29%, admissions 16%, population 15%, and the population rate 1%. Percentage change makes these different measures comparable; it does not give them the same raw units.";
  const { svg, width, height } = frame(
    "growth-chart",
    "Changes in admissions, population, rates and bed days",
    description,
    150 + plotHeadroom(42),
  );
  const x = d3
    .scaleLinear()
    .domain([0, 35])
    .range([111, width - 48]);
  const y = d3
    .scaleBand()
    .domain(rows.map((row) => row.label))
    .range([8, height - 34])
    .padding(0.35);
  const bars = group(svg, "growth-bars")
    .selectAll("rect")
    .data(rows, (row) => row.label)
    .join("rect")
    .attr("class", "data-bar")
    .attr("x", x(0))
    .attr("y", (row) => y(row.label))
    .attr("height", y.bandwidth())
    .attr("width", (row) => x(row.change) - x(0))
    .attr("fill", (row) => row.colour)
    .attr("rx", 2);
  readable(
    bars,
    (row) => `${row.label}: ${precise(row.change)}% change from 2011 to 2021`,
  );
  group(svg, "growth-names")
    .selectAll("text")
    .data(rows)
    .join("text")
    .attr("x", 101)
    .attr("y", (row) => y(row.label) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text((row) => row.label);
  group(svg, "growth-values")
    .selectAll("text")
    .data(rows)
    .join("text")
    .attr("x", (row) => x(row.change) + 5)
    .attr("y", (row) => y(row.label) + y.bandwidth() / 2 + 4)
    .text((row) => "+" + decimal(row.change) + "%");
  group(svg, "growth-axis", `translate(0,${height - 26})`).call(
    d3
      .axisBottom(x)
      .tickValues([0, 15, 30])
      .tickFormat((v) => v + "%")
      .tickSizeOuter(0),
  );
  support("growth-support", {
    title: "National change, 2011–2021",
    description,
    rows,
    columns: [
      ["Measure", (r) => r.label],
      ["2011", (r) => number(r.first)],
      ["2021", (r) => number(r.last)],
      ["Change", (r) => precise(r.change) + "%"],
    ],
    files: ["national"],
    unit: "percentage change",
  });

  const endpoints = [first, last].map((row) => ({
    year: row.year,
    value: row.bed_days / row.hospitalisations,
  }));
  const stayDescription =
    "Recorded bed days divided by admissions were about 4.5 in 2011 and 5.0 in 2021. Bed-day coding and inclusion changed in 2015–16, so this comparison cannot establish that stays became longer.";
  const chart = frame(
    "stay-chart",
    "Recorded bed days per hospital admission",
    stayDescription,
    105 + plotHeadroom(26),
  );
  const sx = d3
    .scaleLinear()
    .domain([0, 6])
    .range([46, chart.width - 45]);
  const marks = group(chart.svg, "stay-marks")
    .selectAll("g")
    .data(endpoints, (row) => row.year)
    .join("g");
  marks
    .selectAll("line")
    .data((row) => [row])
    .join("line")
    .attr("x1", sx(0))
    .attr("x2", (r) => sx(r.value))
    .attr("y1", 25)
    .attr("y2", 25)
    .attr("stroke", "var(--line)")
    .attr("stroke-width", 2);
  marks.attr("transform", (_, i) => `translate(0,${i * (chart.height - 70)})`);
  marks.selectAll("line").attr("y1", 25).attr("y2", 25);
  const dots = marks
    .selectAll("circle")
    .data((row) => [row])
    .join("circle")
    .attr("class", "data-dot")
    .attr("cx", (row) => sx(row.value))
    .attr("cy", 25)
    .attr("r", 7)
    .attr("stroke", "transparent")
    .attr("stroke-width", 12)
    .attr("fill", (_, i, nodes) =>
      d3.select(nodes[i].parentNode).datum().year === 2011
        ? COLOURS.grey
        : COLOURS.teal,
    );
  readable(
    dots,
    (row) =>
      `${row.year}: ${precise(row.value)} recorded bed days per admission`,
  );
  marks
    .selectAll("text.year")
    .data((row) => [row])
    .join("text")
    .attr("class", "year")
    .attr("x", 0)
    .attr("y", 29)
    .text((r) => r.year);
  marks
    .selectAll("text.value")
    .data((row) => [row])
    .join("text")
    .attr("class", "value")
    .attr("x", (r) => sx(r.value) + 12)
    .attr("y", 29)
    .text((r) => decimal(r.value));
  group(chart.svg, "stay-axis", `translate(0,${chart.height - 22})`).call(
    d3
      .axisBottom(sx)
      .tickValues([0, 3, 6])
      .tickFormat((v) => String(v))
      .tickSizeOuter(0),
  );
  support("stay-support", {
    title: "Recorded bed days per admission",
    description: stayDescription,
    rows: endpoints,
    columns: [
      ["Year", (r) => r.year],
      ["Days per admission", (r) => precise(r.value)],
    ],
    files: ["national"],
    unit: "days per admission",
  });
}
